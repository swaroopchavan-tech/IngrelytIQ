'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Result, DecodeHintType, BarcodeFormat } from '@zxing/library';
import {
  CameraIcon,
  BarcodeIcon,
  XIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  LoaderIcon,
  ExternalLinkIcon,
} from './Icons';
import { lookupBarcode, OffProduct } from '@/lib/open-food-facts';
import ProductResultCard from './ProductResultCard';
import { offProductToResultView } from '@/lib/result-view';

interface BarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type LookupState =
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'found'; product: OffProduct }
  | { type: 'not_found'; message: string }
  | { type: 'error'; message: string };

type CameraState =
  | { type: 'idle' }
  | { type: 'starting' }
  | { type: 'active' }
  | { type: 'denied'; message: string }
  | { type: 'no_camera'; message: string }
  | { type: 'error'; message: string };

export default function BarcodeModal({ isOpen, onClose }: BarcodeModalProps) {
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('manual');
  const [manualCode, setManualCode] = useState('');
  const [lookup, setLookup] = useState<LookupState>({ type: 'idle' });
  const [cameraState, setCameraState] = useState<CameraState>({ type: 'idle' });
  const [scannedCode, setScannedCode] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const lookupInProgress = useRef(false);
  const lastScannedCode = useRef<string>('');
  const lastScanTime = useRef<number>(0);

  const stopCamera = useCallback(() => {
    if (controlsRef.current) {
      try { controlsRef.current.stop(); } catch { /* already stopped */ }
      controlsRef.current = null;
    }
    if (readerRef.current) {
      readerRef.current = null;
    }
    setCameraState({ type: 'idle' });
  }, []);

  const performLookup = useCallback(async (code: string) => {
    // Prevent duplicate scans of the same barcode within 5 seconds
    const now = Date.now();
    if (lookupInProgress.current) return;
    if (lastScannedCode.current === code && now - lastScanTime.current < 5000) return;
    lastScannedCode.current = code;
    lastScanTime.current = now;
    lookupInProgress.current = true;
    setLookup({ type: 'loading' });
    setScannedCode(code);

    const result = await lookupBarcode(code);
    if (result.status === 'found' && result.product) {
      setLookup({ type: 'found', product: result.product });
    } else if (result.status === 'not_found') {
      setLookup({ type: 'not_found', message: result.message || `No product found for barcode ${code}.` });
    } else {
      setLookup({ type: 'error', message: result.message || 'An error occurred while looking up the barcode.' });
    }
    lookupInProgress.current = false;
  }, []);

  function createReader(): BrowserMultiFormatReader {
    const hints = new Map();
    // Only try the barcode formats common on Indian packaged food —
    // this dramatically improves detection speed and reliability
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.UPC_EAN_EXTENSION,
    ]);
    hints.set(DecodeHintType.TRY_HARDER, true);
    const reader = new BrowserMultiFormatReader(hints, {
      delayBetweenScanAttempts: 200,
      delayBetweenScanSuccess: 500,
    });
    return reader;
  }

  const startCamera = useCallback(async () => {
    setCameraState({ type: 'starting' });
    setScannedCode(null);
    setLookup({ type: 'idle' });

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState({ type: 'no_camera', message: 'Camera access is not supported by this browser or device.' });
        return;
      }

      // Wait a tick so the video element is definitely mounted in the DOM
      await new Promise((r) => setTimeout(r, 50));

      const videoEl = videoRef.current;
      if (!videoEl) {
        setCameraState({ type: 'error', message: 'Camera element could not be initialized. Please try manual entry.' });
        return;
      }

      const reader = createReader();
      readerRef.current = reader;

      // Prefer the back camera on phones, fall back to any camera on desktop
      const controls = await reader.decodeFromConstraints(
        {
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        },
        videoEl,
        (result: Result | undefined, _err: unknown) => {
          if (result) {
            const code = result.getText().trim();
            if (code) {
              try { controlsRef.current?.stop(); } catch { /* */ }
              controlsRef.current = null;
              setScannedCode(code);
              performLookup(code);
            }
          }
        }
      );

      controlsRef.current = controls;
      setCameraState({ type: 'active' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Permission') || msg.includes('NotAllowed') || msg.includes('denied') || msg.includes('PermissionDenied')) {
        setCameraState({ type: 'denied', message: 'Camera access was denied. Please allow camera permission in your browser settings and try again.' });
      } else if (msg.includes('NotFound') || msg.includes('DevicesNotFound') || msg.includes('no camera') || msg.includes('No video input') || msg.includes('OverconstrainedError')) {
        // OverconstrainedError = back camera not available; retry with any camera
        try {
          const videoEl = videoRef.current;
          if (!videoEl) throw new Error('No video element');
          const reader = readerRef.current || createReader();
          readerRef.current = reader;
          const controls = await reader.decodeFromConstraints(
            { video: true, audio: false },
            videoEl,
            (result: Result | undefined, _err: unknown) => {
              if (result) {
                const code = result.getText().trim();
                if (code) {
                  try { controlsRef.current?.stop(); } catch { /* */ }
                  controlsRef.current = null;
                  setScannedCode(code);
                  performLookup(code);
                }
              }
            }
          );
          controlsRef.current = controls;
          setCameraState({ type: 'active' });
          return;
        } catch (retryErr) {
          const retryMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
          if (retryMsg.includes('NotFound') || retryMsg.includes('DevicesNotFound') || retryMsg.includes('No video input')) {
            setCameraState({ type: 'no_camera', message: 'No camera was found on this device. You can still enter the barcode manually.' });
          } else {
            setCameraState({ type: 'error', message: `Could not start the camera: ${retryMsg}` });
          }
          return;
        }
      } else {
        setCameraState({ type: 'error', message: `Could not start the camera: ${msg}` });
      }
    }
  }, [performLookup]);

  // Clean up camera when modal closes
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setLookup({ type: 'idle' });
      setScannedCode(null);
      setManualCode('');
    }
  }, [isOpen, stopCamera]);

  // Start camera automatically when switching to camera tab
  useEffect(() => {
    if (isOpen && scanMode === 'camera' && cameraState.type === 'idle') {
      startCamera();
    }
    if (scanMode !== 'camera') {
      stopCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanMode, isOpen]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualCode.trim().replace(/\s/g, '');
    if (!clean) return;
    performLookup(clean);
  };

  const handleReset = () => {
    setLookup({ type: 'idle' });
    setScannedCode(null);
    if (scanMode === 'camera' && cameraState.type !== 'active') {
      startCamera();
    } else if (scanMode === 'camera' && cameraState.type === 'active') {
      // restart camera for next scan
      stopCamera();
      setTimeout(() => startCamera(), 100);
    }
  };

  const switchMode = (mode: 'camera' | 'manual') => {
    setLookup({ type: 'idle' });
    setScannedCode(null);
    setScanMode(mode);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <CameraIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Product Barcode Scanner</h3>
              <p className="text-xs text-slate-500">Scan or enter a barcode to look up a product</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/70 hover:bg-slate-300 flex items-center justify-center text-slate-700 transition-colors"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 p-2 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600 flex-shrink-0">
          <button
            type="button"
            onClick={() => switchMode('camera')}
            className={`py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${
              scanMode === 'camera' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            <CameraIcon className="w-4 h-4" />
            <span>Camera Scan</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('manual')}
            className={`py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${
              scanMode === 'manual' ? 'bg-white text-emerald-800 shadow-xs' : 'hover:text-slate-900'
            }`}
          >
            <BarcodeIcon className="w-4 h-4" />
            <span>Manual Entry</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto">
          {/* Result display — shown in both modes when a lookup is in progress or complete */}
          {lookup.type !== 'idle' ? (
            <div className="space-y-4">
              {scannedCode && (
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <BarcodeIcon className="w-4 h-4 text-slate-400" />
                  <span>Barcode: {scannedCode}</span>
                </div>
              )}

              {lookup.type === 'loading' && (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <LoaderIcon className="w-8 h-8 text-emerald-600" />
                  <p className="text-sm font-semibold text-slate-600">Looking up product...</p>
                </div>
              )}

              {lookup.type === 'found' && (
                <>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span className="text-sm font-semibold text-emerald-800">Product found</span>
                  </div>
                  <ProductResultCard view={offProductToResultView(lookup.product)} />
                </>
              )}

              {lookup.type === 'not_found' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                    <AlertTriangleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-amber-900 mb-1">Product not found</p>
                      <p className="text-xs text-amber-800 leading-relaxed">{lookup.message}</p>
                      <p className="text-xs text-amber-700 mt-2">
                        Open Food Facts is a community-maintained database. Not all products are listed yet — you can contribute by adding this product at{' '}
                        <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                          openfoodfacts.org
                        </a>.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full py-3 rounded-xl font-bold text-sm text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition-colors"
                  >
                    Try Another Barcode
                  </button>
                </div>
              )}

              {lookup.type === 'error' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                    <AlertCircleIcon className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-rose-900 mb-1">Lookup failed</p>
                      <p className="text-xs text-rose-800 leading-relaxed">{lookup.message}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full py-3 rounded-xl font-bold text-sm text-emerald-800 bg-emerald-100 hover:bg-emerald-200 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {scanMode === 'camera' ? (
                <div className="space-y-4">
                  {/* Camera viewport — video element is ALWAYS mounted so ZXing can attach.
                      Status overlays are rendered on top when camera is not active. */}
                  <div className="relative aspect-4/3 w-full bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover"
                      muted
                      autoPlay
                      playsInline
                      preload="auto"
                    />

                    {/* Viewfinder overlay (only when active) */}
                    {cameraState.type === 'active' && (
                      <>
                        <div className="absolute inset-8 border-2 border-emerald-400/80 rounded-xl pointer-events-none">
                          <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] animate-[bounce_2.5s_infinite]" />
                        </div>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/80 rounded-full px-3 py-1">
                          <p className="text-[11px] font-semibold text-emerald-300">Point at a barcode to scan automatically</p>
                        </div>
                      </>
                    )}

                    {/* Starting overlay */}
                    {cameraState.type === 'starting' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-slate-950">
                        <LoaderIcon className="w-8 h-8 text-emerald-400" />
                        <p className="text-xs font-semibold text-slate-300">Starting camera...</p>
                      </div>
                    )}

                    {/* Denied overlay */}
                    {cameraState.type === 'denied' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-rose-50">
                        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center">
                          <AlertCircleIcon className="w-6 h-6 text-rose-600" />
                        </div>
                        <p className="text-sm font-bold text-rose-900">Camera Access Denied</p>
                        <p className="text-xs text-rose-700 leading-relaxed max-w-xs">{cameraState.message}</p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="mt-1 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors"
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    {/* No camera overlay */}
                    {cameraState.type === 'no_camera' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-amber-50">
                        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                          <AlertTriangleIcon className="w-6 h-6 text-amber-600" />
                        </div>
                        <p className="text-sm font-bold text-amber-900">No Camera Available</p>
                        <p className="text-xs text-amber-700 leading-relaxed max-w-xs">{cameraState.message}</p>
                        <button
                          type="button"
                          onClick={() => switchMode('manual')}
                          className="mt-1 px-4 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 transition-colors"
                        >
                          Enter Barcode Manually
                        </button>
                      </div>
                    )}

                    {/* Error overlay */}
                    {cameraState.type === 'error' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-rose-50">
                        <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center">
                          <AlertCircleIcon className="w-6 h-6 text-rose-600" />
                        </div>
                        <p className="text-sm font-bold text-rose-900">Camera Error</p>
                        <p className="text-xs text-rose-700 leading-relaxed max-w-xs">{cameraState.message}</p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="mt-1 px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors"
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    {/* Idle overlay */}
                    {cameraState.type === 'idle' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3 bg-slate-100">
                        <CameraIcon className="w-8 h-8 text-slate-400" />
                        <p className="text-xs text-slate-500">Camera is off.</p>
                        <button
                          type="button"
                          onClick={startCamera}
                          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                        >
                          Start Camera
                        </button>
                      </div>
                    )}
                  </div>

                  {cameraState.type === 'active' && (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="w-full py-2.5 rounded-xl font-bold text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      Stop Camera
                    </button>
                  )}

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <ExternalLinkIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Product data is sourced from <strong>Open Food Facts</strong>, a free, community-maintained food database. Some products or details may be incomplete or missing.
                    </p>
                  </div>
                </div>
              ) : (
                /* Manual Barcode Form */
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="manual-barcode"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1"
                    >
                      Enter Barcode Number
                    </label>
                    <div className="relative">
                      <BarcodeIcon className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                      <input
                        id="manual-barcode"
                        type="text"
                        inputMode="numeric"
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="e.g. 8901030383838"
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 font-mono text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        autoFocus
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      Enter any EAN-13 or EAN-8 barcode. Indian products typically start with <strong>890</strong>.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-700/20"
                  >
                    Look Up on Open Food Facts
                  </button>

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <ExternalLinkIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Product data is sourced from <strong>Open Food Facts</strong>, a free, community-maintained food database. Some products or details may be incomplete or missing.
                    </p>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
