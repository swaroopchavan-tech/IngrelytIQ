'use client';

import React, { useState } from 'react';
import { CameraIcon, BarcodeIcon, XIcon, AlertTriangleIcon } from './Icons';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';
import { Product } from '@/types/product';

interface BarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export default function BarcodeModal({
  isOpen,
  onClose,
  onSelectProduct,
}: BarcodeModalProps) {
  const [manualCode, setManualCode] = useState('');
  const [scanMode, setScanMode] = useState<'camera' | 'manual'>('camera');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualCode.trim();
    if (!clean) return;

    const matched = SAMPLE_PRODUCTS.find(
      (p) => p.barcode === clean || p.barcode.includes(clean)
    );

    if (matched) {
      onSelectProduct(matched);
      onClose();
      // Scroll to preview
      document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setFeedbackMsg(`Barcode ${clean} not found in verified database. Try one of our demo Indian barcodes below.`);
    }
  };

  const handleSimulateScan = (product: Product) => {
    setFeedbackMsg(`Scanned: ${product.name}`);
    setTimeout(() => {
      onSelectProduct(product);
      onClose();
      document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth' });
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <CameraIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Product Barcode Scanner</h3>
              <p className="text-xs text-slate-500">Scan any GS1 India EAN-13 packaged barcode</p>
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
        <div className="grid grid-cols-2 p-2 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => {
              setScanMode('camera');
              setFeedbackMsg(null);
            }}
            className={`py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${
              scanMode === 'camera'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <CameraIcon className="w-4 h-4" />
            <span>Camera Viewfinder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setScanMode('manual');
              setFeedbackMsg(null);
            }}
            className={`py-2 rounded-xl flex items-center justify-center gap-2 transition-all ${
              scanMode === 'manual'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'hover:text-slate-900'
            }`}
          >
            <BarcodeIcon className="w-4 h-4" />
            <span>Manual 13-Digit Entry</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {scanMode === 'camera' ? (
            <div className="space-y-4">
              {/* Camera Viewfinder Simulation */}
              <div className="relative aspect-4/3 w-full bg-slate-950 rounded-2xl overflow-hidden flex flex-col items-center justify-center border-2 border-slate-800">
                {/* Viewfinder corners */}
                <div className="absolute inset-8 border-2 border-emerald-400/80 rounded-xl pointer-events-none">
                  {/* Laser animation */}
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] animate-[bounce_2.5s_infinite]" />
                </div>

                <div className="text-center px-4 z-10 space-y-2">
                  <div className="inline-block p-2 rounded-full bg-slate-800/80 text-emerald-400">
                    <BarcodeIcon className="w-6 h-6 animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-slate-200">
                    Align Indian Barcode (EAN-13) within the frame
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Prefix begins with &ldquo;890&rdquo; for Indian manufacturers
                  </p>
                </div>
              </div>

              {/* Demo Quick Scan Triggers */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Click a Sample Indian Barcode to Test:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SAMPLE_PRODUCTS.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleSimulateScan(prod)}
                      className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 text-left transition-all group flex items-center justify-between"
                    >
                      <div className="truncate pr-2">
                        <div className="text-xs font-bold text-slate-800 group-hover:text-emerald-800 truncate">
                          {prod.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          {prod.barcode}
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white font-bold transition-colors">
                        Simulate
                      </span>
                    </button>
                  ))}
                </div>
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
                  Enter EAN-13 Barcode Number
                </label>
                <div className="relative">
                  <BarcodeIcon className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    id="manual-barcode"
                    type="number"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="e.g. 8901030383838"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 font-mono text-base focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  GS1 India registered products typically start with country code prefix <strong>890</strong>.
                </p>
              </div>

              {feedbackMsg && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                  <AlertTriangleIcon className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{feedbackMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-700/20"
              >
                Look Up Barcode Data
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
