'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  CameraIcon,
  BarcodeIcon,
  XIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  LoaderIcon,
  ExternalLinkIcon,
} from './Icons';
import { lookupBarcode, normalizeBarcode, OffProduct } from '@/lib/open-food-facts';

interface BarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductFound: (product: OffProduct) => void;
  initialMode?: 'camera' | 'manual';
}

type LookupState =
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'not_found'; message: string }
  | { type: 'error'; message: string };

export default function BarcodeModal({
  isOpen,
  onClose,
  onProductFound,
  initialMode = 'camera',
}: BarcodeModalProps) {
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>(initialMode);
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [lookup, setLookup] = useState<LookupState>({ type: 'idle' });
  const [scannedCode, setScannedCode] = useState<string | null>(null);

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setScanMode(initialMode || 'camera');
      setManualError(null);
      setLookup({ type: 'idle' });
      setScannedCode(null);
    }
  }

  const lookupInProgress = useRef(false);
  const lookupAttempt = useRef(0);
  const callbacks = useRef({ onClose, onProductFound });

  useEffect(() => {
    callbacks.current = { onClose, onProductFound };
  }, [onClose, onProductFound]);

  const closeModal = useCallback(() => {
    lookupAttempt.current += 1;
    lookupInProgress.current = false;
    setLookup({ type: 'idle' });
    setScannedCode(null);
    setManualCode('');
    setManualError(null);
    callbacks.current.onClose();
  }, []);

  const performLookup = useCallback(async (code: string) => {
    if (lookupInProgress.current) return;
    const attempt = ++lookupAttempt.current;
    lookupInProgress.current = true;
    setLookup({ type: 'loading' });
    setScannedCode(code);

    try {
      const result = await lookupBarcode(code);
      if (attempt !== lookupAttempt.current) return;
      if (result.status === 'found' && result.product) {
        callbacks.current.onProductFound(result.product);
        closeModal();
      } else if (result.status === 'not_found') {
        setLookup({
          type: 'not_found',
          message: result.message || `No product found for barcode ${code}.`,
        });
      } else {
        setLookup({
          type: 'error',
          message: result.message || 'An error occurred while looking up the barcode.',
        });
      }
    } catch (error) {
      if (attempt !== lookupAttempt.current) return;
      const message = error instanceof Error ? error.message : 'Please try again.';
      setLookup({ type: 'error', message: `Barcode lookup failed: ${message}` });
    } finally {
      if (attempt === lookupAttempt.current) {
        lookupInProgress.current = false;
      }
    }
  }, [closeModal]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualCode.trim().replace(/\s/g, '');
    const validation = normalizeBarcode(clean);
    if ('error' in validation) {
      setManualError(validation.error);
      return;
    }
    setManualError(null);
    performLookup(validation.barcode);
  };

  const handleReset = () => {
    lookupAttempt.current += 1;
    lookupInProgress.current = false;
    setLookup({ type: 'idle' });
    setScannedCode(null);
    setManualError(null);
  };

  const switchMode = (mode: 'camera' | 'manual') => {
    lookupAttempt.current += 1;
    lookupInProgress.current = false;
    setLookup({ type: 'idle' });
    setScannedCode(null);
    setManualError(null);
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
              <h3 className="font-extrabold text-slate-900 text-lg">Product Barcode Lookup</h3>
              <p className="text-xs text-slate-500">Enter a barcode to look up a product via Open Food Facts</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeModal}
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
            <span>Camera · Coming Soon</span>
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
          ) : scanMode === 'camera' ? (
            <div className="flex flex-col items-center py-5 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <CameraIcon className="h-7 w-7" />
              </div>
              <span className="mb-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-teal-800">
                Camera · Coming Soon
              </span>
              <h4 className="mt-2 text-lg font-extrabold text-slate-900">Camera scanning coming soon</h4>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                Camera barcode scanning is being improved. You can still find products by entering their barcode manually.
              </p>
              <button
                type="button"
                onClick={() => switchMode('manual')}
                className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-700/15 transition-colors hover:from-emerald-700 hover:to-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 sm:w-auto"
              >
                <BarcodeIcon className="h-4 w-4" />
                Enter Barcode Manually
              </button>
            </div>
          ) : (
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
                        maxLength={14}
                        value={manualCode}
                        onChange={(e) => {
                          setManualCode(e.target.value.replace(/[^0-9]/g, ''));
                          setManualError(null);
                        }}
                        placeholder="e.g. 8901030383838"
                        className={`w-full pl-11 pr-4 py-3 rounded-xl border font-mono text-base focus:outline-none focus:ring-2 ${
                          manualError
                            ? 'border-rose-300 focus:ring-rose-500'
                            : 'border-slate-200 focus:ring-emerald-500'
                        }`}
                        autoFocus
                      />
                    </div>
                    {manualError ? (
                      <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                        <AlertCircleIcon className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{manualError}</span>
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500 mt-1.5">
                        Enter any EAN-13, EAN-8, UPC-A, or UPC-E barcode. Indian products typically start with <strong>890</strong>.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    title="Scan or look up barcode"
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-700/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <BarcodeIcon className="w-4 h-4" />
                    <span>Scan Barcode</span>
                  </button>

                  <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <ExternalLinkIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Product data is sourced from <strong>Open Food Facts</strong>, a free, community-maintained food database. Some products or details may be incomplete or missing.
                    </p>
                  </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
