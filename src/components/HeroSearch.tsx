'use client';

import React, { useState } from 'react';
import { SearchIcon, BarcodeIcon, CameraIcon, SparklesIcon, ShieldCheckIcon, AlertCircleIcon } from './Icons';
import FloatingFoodProducts from './FloatingFoodProducts';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';
import { Product } from '@/types/product';

interface HeroSearchProps {
  onSelectProduct: (product: Product) => void;
  onOpenScanner: () => void;
  activeProductId: string;
}

export default function HeroSearch({
  onSelectProduct,
  onOpenScanner,
  activeProductId,
}: HeroSearchProps) {
  const [searchMode, setSearchMode] = useState<'name' | 'barcode'>('name');
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Filter products based on search query
  const filteredProducts = query.trim()
    ? SAMPLE_PRODUCTS.filter((p) => {
        const q = query.toLowerCase();
        if (searchMode === 'barcode') {
          return p.barcode.includes(q);
        }
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.barcode.includes(q)
        );
      })
    : [];

  const handleSelect = (product: Product) => {
    onSelectProduct(product);
    setQuery('');
    setIsFocused(false);
    // Smooth scroll down to preview
    const previewEl = document.getElementById('product-preview');
    if (previewEl) {
      previewEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // In barcode mode, open the scanner modal which performs a real
    // Open Food Facts lookup for the entered barcode.
    if (searchMode === 'barcode') {
      onOpenScanner();
      return;
    }

    // Name search: if there's an exact sample match, select it
    const match = SAMPLE_PRODUCTS.find(
      (p) =>
        p.name.toLowerCase() === query.trim().toLowerCase() ||
        p.barcode === query.trim()
    );

    if (match) {
      handleSelect(match);
    } else if (filteredProducts.length > 0) {
      handleSelect(filteredProducts[0]);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-slate-50 to-white pt-10 pb-16 md:pt-16 md:pb-24 border-b border-slate-100">
      {/* Decorative background grid pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.12] pointer-events-none" />

      {/* Decorative ambient gradients */}
      <div className="absolute top-0 right-1/4 -z-10 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-10 -z-10 w-72 h-72 bg-teal-200/25 rounded-full blur-3xl pointer-events-none" />

      {/* Premium Floating 3D Food Products */}
      <FloatingFoodProducts />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        {/* Pill Tagline */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
          <SparklesIcon className="w-4 h-4 text-emerald-700" />
          <span>India-First Packaged Food Transparency Platform</span>
          <span className="hidden sm:inline text-emerald-400">•</span>
          <span className="hidden sm:inline font-bold text-emerald-900">Know What&apos;s Inside.</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.15] mb-5">
          Unmask What&apos;s Really In Your{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 underline decoration-emerald-300 decoration-wavy decoration-2 underline-offset-8">
            Packaged Food
          </span>
        </h1>

        {/* Subhead */}
        <p className="max-w-3xl mx-auto text-base sm:text-lg md:text-xl text-slate-600 font-normal leading-relaxed mb-10">
          From misleading <strong className="text-slate-800 font-semibold">&ldquo;100% Atta&rdquo;</strong> claims masking palm oil to hidden sugars in kids&apos; drinks. Decode manufacturer fine-print against FSSAI &amp; ICMR benchmarks with zero corporate bias.
        </p>

        {/* Search & Barcode Card Hub */}
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-3 sm:p-4 shadow-xl shadow-slate-200/60 border border-emerald-100/90">
          {/* Mode Switch Tabs */}
          <div className="flex items-center justify-between pb-3 px-1 border-b border-slate-100 text-xs font-semibold text-slate-500">
            <div className="flex items-center space-x-1 sm:space-x-2">
              <button
                type="button"
                onClick={() => setSearchMode('name')}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg transition-all ${
                  searchMode === 'name'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <SearchIcon className="w-3.5 h-3.5" />
                <span>Search by Product / Brand</span>
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('barcode')}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg transition-all ${
                  searchMode === 'barcode'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <BarcodeIcon className="w-3.5 h-3.5" />
                <span>Enter Barcode (EAN-13)</span>
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              Official FSSAI Database
            </span>
          </div>

          {/* Form Input Area */}
          <form onSubmit={handleBarcodeSubmit} className="relative mt-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  {searchMode === 'name' ? (
                    <SearchIcon className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <BarcodeIcon className="w-5 h-5 text-emerald-600" />
                  )}
                </div>

                <input
                  type={searchMode === 'barcode' ? 'number' : 'text'}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  placeholder={
                    searchMode === 'name'
                      ? 'Search e.g. "Atta Biscuits", "Masala Noodles", "Malt Drink", "Peanut Butter"...'
                      : 'Enter 13-digit Indian barcode (e.g., 8901030383838)...'
                  }
                  className="w-full pl-12 pr-4 py-4 text-slate-900 text-base sm:text-lg placeholder:text-slate-400 rounded-2xl bg-slate-50/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>

              {/* Action Buttons */}
              <button
                type="button"
                onClick={onOpenScanner}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-4 rounded-2xl font-bold text-sm text-emerald-950 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300/80 transition-all active:scale-95 whitespace-nowrap cursor-pointer shadow-xs"
                title="Open Live Barcode Scanner"
              >
                <CameraIcon className="w-5 h-5 text-emerald-700" />
                <span>Scan Product</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center px-6 py-4 rounded-2xl font-bold text-base text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Analyze</span>
              </button>
            </div>

            {/* Instant Filter Dropdown */}
            {isFocused && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-30 overflow-hidden text-left divide-y divide-slate-100">
                {filteredProducts.length > 0 ? (
                  <>
                    <div className="px-4 py-2 bg-slate-50 text-xs font-semibold text-slate-500">
                      Matching Verified Indian Products ({filteredProducts.length})
                    </div>
                    {filteredProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleSelect(prod)}
                        className="w-full px-4 py-3 text-left hover:bg-emerald-50/60 flex items-center justify-between transition-colors group cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 text-sm group-hover:text-emerald-800">
                            {prod.name}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{prod.brand}</span>
                            <span>•</span>
                            <span className="font-mono text-slate-400">Barcode: {prod.barcode}</span>
                            <span>•</span>
                            <span className="text-emerald-700 font-medium">{prod.category}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
                              prod.insights.novaGroup === 4
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            NOVA {prod.insights.novaGroup}
                          </span>
                        </div>
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="p-4 text-center text-sm text-slate-500">
                    <AlertCircleIcon className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                    No exact match found for &ldquo;{query}&rdquo;. Try clicking one of our verified benchmark products below!
                  </div>
                )}
              </div>
            )}
          </form>

          {/* Quick Indian Grocery Benchmark Pills */}
          <div className="mt-3.5 pt-3 border-t border-slate-100 text-left">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Instant Label Benchmarks:
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_PRODUCTS.map((prod) => {
                const isActive = prod.id === activeProductId;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => handleSelect(prod)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-emerald-700 text-white shadow-xs scale-102 ring-2 ring-emerald-500/30'
                        : 'bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border border-slate-200/60'
                    }`}
                  >
                    <span>{prod.name.split(' ')[0]} {prod.name.split(' ')[1] || ''}</span>
                    <span
                      className={`text-[10px] px-1 py-0.2 rounded font-mono ${
                        isActive ? 'bg-emerald-800 text-emerald-200' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {prod.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Trust Badges Bar */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 border-t border-slate-200/70 text-left">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
              <ShieldCheckIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">100% Unbiased</div>
              <div className="text-[11px] text-slate-500">Zero brand fees or pay-for-ratings</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
              <BarcodeIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">GS1 India Ready</div>
              <div className="text-[11px] text-slate-500">Supports standard 890 series EAN-13</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
              <SparklesIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">FSSAI Aligned</div>
              <div className="text-[11px] text-slate-500">Mandatory food label disclosures</div>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
              <AlertCircleIcon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">ICMR-NIN Limits</div>
              <div className="text-[11px] text-slate-500">Salt, sugar &amp; palm fat thresholds</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
