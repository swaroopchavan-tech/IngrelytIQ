'use client';

import React, { useState, useRef } from 'react';
import { SearchIcon, BarcodeIcon, CameraIcon, SparklesIcon, ShieldCheckIcon, AlertCircleIcon, LoaderIcon } from './Icons';
import FloatingFoodProducts from './FloatingFoodProducts';
import {
  createSearchRequestGuard,
  getCachedSearchResult,
  getUniqueExactProductMatch,
  lookupBarcode,
  searchProducts,
  OffProduct,
} from '@/lib/open-food-facts';

interface HeroSearchProps {
  onOpenScanner: (mode?: 'camera' | 'manual') => void;
  onSelectOffProduct: (product: OffProduct) => void;
}

export default function HeroSearch({
  onOpenScanner,
  onSelectOffProduct,
}: HeroSearchProps) {
  const [searchMode, setSearchMode] = useState<'name' | 'barcode'>('name');
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [offResults, setOffResults] = useState<OffProduct[]>([]);
  const [offSearching, setOffSearching] = useState(false);
  const [offSearched, setOffSearched] = useState(false);
  const [offSearchError, setOffSearchError] = useState<string | null>(null);
  const searchRequestGuard = useRef(createSearchRequestGuard());

  const resetOffSearch = () => {
    setOffResults([]);
    setOffSearching(false);
    setOffSearched(false);
    setOffSearchError(null);
  };

  const handleQueryChange = (nextQuery: string) => {
    searchRequestGuard.current.invalidate();
    setQuery(searchMode === 'barcode' ? nextQuery.replace(/\D/g, '').slice(0, 14) : nextQuery);
    resetOffSearch();
  };

  const handleSearchModeChange = (mode: 'name' | 'barcode') => {
    searchRequestGuard.current.invalidate();
    setSearchMode(mode);
    setQuery((current) => mode === 'barcode' ? current.replace(/\D/g, '').slice(0, 14) : current);
    resetOffSearch();
  };

  const runProductSearch = async (q: string) => {
    const requestVersion = searchRequestGuard.current.begin();
    setIsFocused(true);
    setOffSearchError(null);
    setOffResults([]);
    setOffSearched(false);

    const cachedResult = getCachedSearchResult(q);
    if (cachedResult) {
      setOffSearching(false);
      applySearchResult(q, cachedResult, requestVersion);
      return;
    }

    setOffSearching(true);
    const result = await searchProducts(q);
    applySearchResult(q, result, requestVersion);
  };

  const runBarcodeLookup = async (barcode: string) => {
    const requestVersion = searchRequestGuard.current.begin();
    setIsFocused(true);
    setOffSearchError(null);
    setOffResults([]);
    setOffSearched(false);
    setOffSearching(true);

    const result = await lookupBarcode(barcode);
    if (!searchRequestGuard.current.isCurrent(requestVersion)) return;

    setOffSearching(false);
    setOffSearched(true);
    if (result.status === 'found' && result.product) {
      handleSelectOff(result.product);
      return;
    }

    setOffSearchError(result.message ?? `No product found for barcode ${barcode}.`);
  };

  const applySearchResult = (
    q: string,
    result: Awaited<ReturnType<typeof searchProducts>>,
    requestVersion: number,
  ) => {
    if (!searchRequestGuard.current.isCurrent(requestVersion)) return;

    setOffSearching(false);
    setOffSearched(true);
    if (result.status === 'found') {
      const exactMatch = getUniqueExactProductMatch(q, result);
      if (exactMatch) {
        handleSelectOff(exactMatch);
        return;
      }
      setOffResults(result.products);
    } else {
      setOffResults([]);
    }
    setOffSearchError(
      result.status === 'error' || result.status === 'unavailable'
        ? result.message ?? 'Open Food Facts search failed. Please try again.'
        : null
    );
  };

  const handleSelectOff = (product: OffProduct) => {
    searchRequestGuard.current.invalidate();
    onSelectOffProduct(product);
    setIsFocused(false);
    resetOffSearch();
  };

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (searchMode === 'barcode') {
      if (!q) {
        searchRequestGuard.current.invalidate();
        setIsFocused(true);
        setOffSearching(false);
        setOffSearched(true);
        setOffSearchError('Please enter a barcode number.');
        return;
      }
      await runBarcodeLookup(q);
      return;
    }
    if (!q) return;

    await runProductSearch(q);
  };

  const offResultsFiltered = offResults;

  const showDropdown =
    ((isFocused || offSearching || offSearched) && query.trim().length > 0) ||
    (searchMode === 'barcode' && offSearched && Boolean(offSearchError));
  const hasOffMatches = offResultsFiltered.length > 0;
  const showSearchError = offSearched && !offSearching && Boolean(offSearchError);
  const showNoResults = offSearched && !offSearching && !showSearchError && !hasOffMatches;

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
          Review product names, ingredient lists, allergens, and nutrition values reported in Open Food Facts. We distinguish reported information from missing data and link health context to public sources.
        </p>

        {/* Search & Barcode Card Hub */}
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-3 sm:p-4 shadow-xl shadow-slate-200/60 border border-emerald-100/90">
          {/* Mode Switch Tabs */}
          <div className="flex items-center justify-between pb-3 px-1 border-b border-slate-100 text-xs font-semibold text-slate-500">
            <div className="flex items-center space-x-1 sm:space-x-2">
              <button
                type="button"
                onClick={() => handleSearchModeChange('name')}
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
                onClick={() => handleSearchModeChange('barcode')}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg transition-all ${
                  searchMode === 'barcode'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <BarcodeIcon className="w-3.5 h-3.5" />
                <span>Enter Barcode</span>
              </button>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              Open Food Facts records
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
                  type="text"
                  inputMode={searchMode === 'barcode' ? 'numeric' : 'search'}
                  maxLength={searchMode === 'barcode' ? 14 : undefined}
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                  placeholder={
                    searchMode === 'name'
                      ? 'Search e.g. "Oreo", "Kurkure", "Maggi", "Parle-G", "Good Day", "Aashirvaad Atta"...'
                      : 'Enter an 8, 12, 13, or 14-digit barcode...'
                  }
                  className="w-full pl-12 pr-4 py-4 text-slate-900 text-base sm:text-lg placeholder:text-slate-400 rounded-2xl bg-slate-50/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>

              {/* Action Buttons */}
              <button
                type="button"
                onClick={() => {
                  if (searchMode === 'barcode' && query.trim()) {
                    void runBarcodeLookup(query.trim());
                  } else {
                    onOpenScanner('camera');
                  }
                }}
                className="hidden sm:inline-flex items-center gap-2 px-5 py-4 rounded-2xl font-bold text-sm text-emerald-950 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300/80 transition-all active:scale-95 whitespace-nowrap cursor-pointer shadow-xs"
                title={searchMode === 'barcode' && query.trim() ? 'Look up this barcode' : 'Open Live Barcode Scanner'}
              >
                <CameraIcon className="w-5 h-5 text-emerald-700" />
                <span>{searchMode === 'barcode' && query.trim() ? 'Scan Barcode' : 'Scan Product'}</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center px-6 py-4 rounded-2xl font-bold text-base text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-700/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Analyze</span>
              </button>
            </div>

            {/* Instant Filter Dropdown */}
            {showDropdown && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl z-30 overflow-hidden text-left divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {/* Open Food Facts live search results */}
                {(searchMode === 'name' || offSearching || offSearched) && (
                  <>
                    <div className="px-4 py-2 bg-emerald-50/50 text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                      <span>{searchMode === 'barcode' ? 'Open Food Facts Barcode Lookup' : 'Open Food Facts Results'}</span>
                      {offSearching && <LoaderIcon className="w-3.5 h-3.5 text-emerald-600" />}
                      {!offSearching && hasOffMatches && (
                        <span className="text-slate-400 font-normal">({offResultsFiltered.length})</span>
                      )}
                    </div>

                    {offSearching && offResultsFiltered.length === 0 && (
                      <div className="px-4 py-3 text-sm text-slate-500 flex items-center gap-2">
                        <LoaderIcon className="w-4 h-4 text-emerald-500" />
                        <span>Searching Open Food Facts...</span>
                      </div>
                    )}

                    {!offSearching && hasOffMatches && (
                      offResultsFiltered.slice(0, 8).map((prod) => (
                        <button
                          key={prod.barcode}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectOff(prod)}
                          className="w-full px-4 py-3 text-left hover:bg-emerald-50/60 flex items-center gap-3 transition-colors group cursor-pointer"
                        >
                          {prod.imageSmallUrl || prod.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={prod.imageSmallUrl || prod.imageUrl || ''}
                              alt={prod.name}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex-shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-900 text-sm group-hover:text-emerald-800 truncate">
                              {prod.name}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="truncate">{prod.brand}</span>
                              <span>•</span>
                              <span className="font-mono text-slate-400">{prod.barcode}</span>
                            </div>
                          </div>
                          {prod.nutritionGrade && (
                            <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-100 text-emerald-800 flex-shrink-0">
                              Nutri-Score {prod.nutritionGrade.toUpperCase()}
                            </span>
                          )}
                        </button>
                      ))
                    )}

                    {showSearchError && (
                      <div className="p-4 text-center text-sm text-slate-500">
                        <AlertCircleIcon className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                        <p>{offSearchError}</p>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            if (searchMode === 'barcode') {
                              void runBarcodeLookup(query.trim());
                            } else {
                              void runProductSearch(query.trim());
                            }
                          }}
                          className="mt-2 font-semibold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
                        >
                          {searchMode === 'barcode' ? 'Retry barcode lookup' : 'Retry search'}
                        </button>
                      </div>
                    )}

                    {showNoResults && (
                      <div className="p-4 text-center text-sm text-slate-500">
                        <AlertCircleIcon className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                        No products found for &ldquo;{query}&rdquo; in the Open Food Facts database.
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </form>

          {/* Open Food Facts data note */}
          <div className="mt-3.5 pt-3 border-t border-slate-100 text-left">
            <p className="text-xs leading-5 text-slate-500">
              Search and analysis results come from Open Food Facts. Records are community-submitted and may be incomplete; check the product packaging for current ingredient and allergen information.
            </p>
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
