'use client';

import React, { useState } from 'react';
import { OffProduct } from '@/lib/open-food-facts';
import { offProductToResultView } from '@/lib/result-view';
import {
  FssaiVegIcon,
  FssaiNonVegIcon,
  ShieldCheckIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  InfoIcon,
  FlameIcon,
  LeafIcon,
  BarcodeIcon,
  ChevronRightIcon,
} from './Icons';

interface ProductPreviewProps {
  product: OffProduct;
  onSelectAlternative: (product: OffProduct) => void;
  id?: string;
  showcase?: boolean;
}

export default function ProductPreview({
  product,
  id = 'product-preview',
  showcase = false,
}: ProductPreviewProps) {
  const [activeTab, setActiveTab] = useState<'nutrition' | 'ingredients' | 'insights'>('nutrition');
  const [copied, setCopied] = useState(false);
  const analysis = toProductAnalysisViewModel(product);
  const isDemo = analysis.source === 'demo';

  const handleCopyBarcode = () => {
    if (!analysis.barcode) return;
    navigator.clipboard.writeText(analysis.barcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rdaPer100g = {
    energy: isDemo && analysis.nutrition.energyKcal !== null
      ? Math.round((analysis.nutrition.energyKcal / 2000) * 100)
      : null,
    addedSugar: isDemo && analysis.nutrition.addedSugarsG !== null
      ? Math.round((analysis.nutrition.addedSugarsG / 50) * 100)
      : null,
    saturatedFat: isDemo && analysis.nutrition.saturatedFatG !== null
      ? Math.round((analysis.nutrition.saturatedFatG / 22) * 100)
      : null,
    sodium: isDemo && analysis.nutrition.sodiumMg !== null
      ? Math.round((analysis.nutrition.sodiumMg / 2000) * 100)
      : null,
  };
  const displayValue = (value: number | null, unit: string) =>
    value === null ? 'Not available' : `${value}${unit}`;
  const nutritionBasisLabel = analysis.nutritionBasis === '100ml' ? '100 ml' : '100 g';
  const perServingValue = (key: keyof NonNullable<typeof analysis.nutritionPerServing>, unit: string) =>
    displayValue(analysis.nutritionPerServing?.[key] ?? null, unit);
  const sodiumIsMeaningful = analysis.nutrition.sodiumMg !== null &&
    (analysis.nutrition.sodiumMg > 0 || analysis.nutrition.saltG === null || analysis.nutrition.saltG <= 0);
  const sodiumOrSalt = sodiumIsMeaningful
    ? displayValue(analysis.nutrition.sodiumMg, ' mg')
    : displayValue(analysis.nutrition.saltG, ' g salt');
  const servingSodiumIsMeaningful = analysis.nutritionPerServing?.sodiumMg !== null &&
    analysis.nutritionPerServing?.sodiumMg !== undefined
    && (analysis.nutritionPerServing.sodiumMg > 0 ||
      analysis.nutritionPerServing.saltG === null ||
      analysis.nutritionPerServing.saltG <= 0);
  const servingSodiumOrSalt = servingSodiumIsMeaningful
    ? displayValue(analysis.nutritionPerServing?.sodiumMg ?? null, ' mg')
    : displayValue(analysis.nutritionPerServing?.saltG ?? null, ' g salt');
  return (
    <section
      id={id}
      className={showcase ? 'h-full' : 'py-12 md:py-20 bg-slate-50/80 border-b border-slate-200/80'}
    >
      <div className={showcase ? 'w-full' : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8'}>
        {/* Section Header */}
        <div className={`flex flex-col md:flex-row md:items-end justify-between ${showcase ? 'mb-5' : 'mb-8'} gap-4`}>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-600" />
              <span>{isDemo ? 'Independent FSSAI Label Audit' : 'Product Analysis'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Live Product Transparency Breakdown
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              {isDemo
                ? 'Factual ingredient listings and laboratory-verified nutritional panels as disclosed on Indian market packaging.'
                : 'Product details and nutrition values reported in the Open Food Facts database.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-2xs self-start md:self-auto">
            <a href={analysis.sourceUrl ?? 'https://world.openfoodfacts.org'} target="_blank" rel="noopener noreferrer" className="hover:text-slate-700">
              Open Food Facts record
            </a>
            {analysis.lastModifiedAt && (
              <span>Last updated {formatRecordDate(analysis.lastModifiedAt)}</span>
            )}
          </div>
        </div>

        {/* Main Product Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          {/* Top Bar: Brand, Category, Barcode, FSSAI */}
          <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50/50 via-white to-emerald-50/30">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  {/* FSSAI Veg/Non-veg symbol */}
                  {analysis.dietaryType === 'veg' ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                      {isDemo ? <FssaiVegIcon className="w-4 h-4" /> : <LeafIcon className="w-4 h-4 text-emerald-600" />}
                      <span>{isDemo ? '100% Vegetarian' : 'Vegetarian (reported)'}</span>
                    </div>
                  ) : analysis.dietaryType === 'vegan' ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                      <LeafIcon className="w-4 h-4 text-emerald-600" />
                      <span>{isDemo ? '100% Vegan' : 'Vegan (reported)'}</span>
                    </div>
                  ) : analysis.dietaryType === 'non-veg' ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-xs font-semibold">
                      {isDemo ? <FssaiNonVegIcon className="w-4 h-4" /> : <span className="w-3 h-3 rounded-sm border border-amber-600" />}
                      <span>{isDemo ? 'Non-Vegetarian' : 'Non-vegetarian (reported)'}</span>
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                      Dietary type: Not verified
                    </span>
                  )}

                  {analysis.category && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                      {analysis.category}
                    </span>
                  )}

                  {analysis.nutritionGrade && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                      Nutri-Score {analysis.nutritionGrade.toUpperCase()} (reported)
                    </span>
                  )}

                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-mono">
                    FSSAI Lic. #{analysis.fssaiNumber ?? 'Not available'}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {analysis.name}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">{analysis.brand ?? 'Brand not available'}</span>
                  <span className="text-slate-300">•</span>
                  <span>Net Qty: <strong className="text-slate-700">{analysis.packSize ?? 'Not available'}</strong></span>
                  <span className="text-slate-300">•</span>
                  <span>Serving Size: <strong className="text-slate-700">{analysis.servingSize ?? 'Not available'}</strong></span>
                </div>

                {!isDemo && analysis.labels.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1" aria-label="Labels reported by Open Food Facts">
                    <span className="text-xs font-semibold text-slate-500">Open Food Facts labels:</span>
                    {analysis.labels.map((label, index) => (
                      <span key={`${label}-${index}`} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700">
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {analysis.imageUrl && !showcase && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={analysis.imageUrl} alt={analysis.name} className="w-24 h-24 rounded-xl object-cover border border-slate-200 flex-shrink-0" />
              )}

              {/* Barcode badge & NOVA rating */}
              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                {analysis.barcode ? <button
                  type="button"
                  onClick={handleCopyBarcode}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono border border-slate-200 transition-colors cursor-pointer"
                  title="Click to copy EAN-13 barcode"
                >
                  <BarcodeIcon className="w-4 h-4 text-slate-600" />
                  <span>{analysis.barcode}</span>
                  <span className="text-[10px] text-emerald-700 font-sans font-semibold">
                    {copied ? '✓ Copied' : 'Copy'}
                  </span>
                </button> : <span className="text-xs text-slate-500">Barcode not available</span>}

                {analysis.novaGroup !== null && <div className="flex items-center gap-2">
                  <div
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs tracking-wide flex items-center gap-1.5 ${
                      isDemo && analysis.novaGroup === 4
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : isDemo
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    <span>NOVA Group {analysis.novaGroup}</span>
                    {analysis.novaLabel && <span className="font-medium text-[11px]">{analysis.novaLabel}</span>}
                  </div>
                </div>}
              </div>
            </div>

            {/* Front-of-Pack Reality Check Box */}
            <div className={`mt-6 p-4 rounded-2xl border flex items-start gap-3 ${isDemo ? 'bg-amber-50/80 border-amber-200/90 text-amber-950' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
              <AlertTriangleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs tracking-wider uppercase text-amber-900 block mb-0.5">
                  {isDemo ? 'Front-of-Pack Transparency Reality Check:' : 'Data Verification:'}
                </span>
                <p className="text-xs sm:text-sm leading-relaxed">
                  {analysis.frontOfPackRealityCheck ?? 'Open Food Facts product details are community-submitted and have not been independently verified by FoodIQ.'}
                </p>
              </div>
            </div>

            {/* Declared Allergens (Free V1 Essential Safety - Rule 5) */}
            {product.allergens && (
              <div className={`mt-3.5 p-4 rounded-2xl border flex items-start gap-3 ${
                product.allergens.length > 0
                  ? 'bg-rose-50/90 border-rose-200/90 text-rose-950'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <div className="p-1 rounded-lg bg-rose-200/80 text-rose-800 flex-shrink-0 mt-0.5">
                  <AlertCircleIcon className="w-4 h-4" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-xs tracking-wider uppercase text-rose-900">
                        {isDemo ? 'FSSAI Declared Allergens (Free V1 Essential Safety):' : 'Allergens reported in Open Food Facts:'}
                      </span>
                      {product.allergens.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {product.allergens.map((alg, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-rose-200 text-rose-950 text-xs font-bold font-mono"
                          >
                            ⚠ {alg}
                          </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-600">
                          Not reported — check the package; absence is not confirmed.
                        </span>
                      )}
                    </div>

                    {isDemo && <a
                      href="#product-comparison"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <span>Compare in Free V1 (2 items)</span>
                      <span>→</span>
                    </a>}
                  </div>
                  {analysis.declaredAllergenNote && (
                    <p className="text-xs text-rose-900 leading-relaxed font-medium">
                      {analysis.declaredAllergenNote}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 4 Quick Transparency Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100 bg-white">
            {/* 1. Palm Oil */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Palm Oil / Industrial Fat
              </span>
              <div className="my-2">
                {analysis.palmOilStatus === 'present' ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold text-xs">
                    <AlertTriangleIcon className="w-3.5 h-3.5" />
                    <span>Palm Oil Present</span>
                  </div>
                ) : analysis.palmOilStatus === 'not-detected' ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs">
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    <span>No Palm Oil Detected</span>
                  </div>
                ) : <span className="text-xs font-semibold text-slate-500">Not verified</span>}
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                {analysis.palmOilDetail ?? 'Not verified from available ingredient data.'}
              </p>
            </div>

            {/* 2. Added Sugar */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Added Sugars
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {displayValue(analysis.nutrition.addedSugarsG, 'g')}
                </span>
                <span className="text-xs text-slate-500 font-medium">/ {nutritionBasisLabel}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">{isDemo ? 'ICMR Max Threshold:' : 'Open Food Facts:'}</span>
                <span
                  className={`font-bold uppercase ${
                    analysis.addedSugarLevel === 'high'
                      ? 'text-rose-600'
                      : analysis.addedSugarLevel === 'moderate'
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {analysis.addedSugarLevel ?? 'Not available'}
                </span>
              </div>
            </div>

            {/* 3. Sodium */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sodium / Salt
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {sodiumOrSalt}
                </span>
                <span className="text-xs text-slate-500 font-medium">/ {nutritionBasisLabel}</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">Reported assessment:</span>
                <span
                  className={`font-bold ${
                    analysis.sodiumLevel === 'high' ? 'text-rose-600' : analysis.sodiumLevel ? 'text-emerald-600' : 'text-slate-500'
                  }`}
                >
                  {analysis.sodiumLevel ?? (isDemo ? `${rdaPer100g.sodium}% RDA` : 'Not assessed')}
                </span>
              </div>
            </div>

            {/* 4. Trans Fat */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Reported Trans Fat
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {displayValue(analysis.nutrition.transFatG, 'g')}
                </span>
                <span className="text-xs text-slate-500 font-medium">/ {nutritionBasisLabel}</span>
              </div>
              {analysis.transFatFree === null ? (
                <span className="text-[11px] text-slate-500">Not verified</span>
              ) : analysis.transFatFree ? (
                <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  <span>Under 0.2% FSSAI Limit</span>
                </div>
              ) : <span className="text-[11px] text-slate-500">Not classified</span>}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-slate-200 bg-slate-50/60 px-6 sm:px-8 flex space-x-6">
            <button
              type="button"
              onClick={() => setActiveTab('nutrition')}
              className={`py-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'nutrition'
                  ? 'border-emerald-600 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {isDemo ? 'FSSAI Nutrition Table' : 'Nutrition Facts (Open Food Facts)'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ingredients')}
              className={`py-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'ingredients'
                  ? 'border-emerald-600 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {isDemo ? `Ingredient Transparency (${analysis.ingredients?.length ?? 0})` : 'Ingredients (Open Food Facts)'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              className={`py-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
                activeTab === 'insights'
                  ? 'border-emerald-600 text-emerald-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {isDemo ? 'Label Verification Notes' : 'Product Data Notes'}
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-6 sm:p-8">
            {/* TAB 1: NUTRITION FACTS */}
            {activeTab === 'nutrition' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
                  <span>{isDemo ? 'Standard Indian packaged food nutritional panel per 100 grams.' : `Nutrition values per ${nutritionBasisLabel} as reported in Open Food Facts.`}</span>
                  {isDemo && <span className="font-semibold">Adult RDA based on 2,000 kcal diet (ICMR-NIN)</span>}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-100/80 text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <th className="py-3 px-4 rounded-l-lg">Nutrient Metric</th>
                        <th className="py-3 px-4">Per {nutritionBasisLabel}</th>
                        <th className="py-3 px-4">{isDemo ? `Est. Per Serving (${analysis.servingSize})` : 'Reported per serving'}</th>
                        <th className="py-3 px-4 rounded-r-lg">% Daily RDA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      <tr>
                        <td className="py-3 px-4 font-bold flex items-center gap-2">
                          <FlameIcon className="w-4 h-4 text-amber-500" />
                          <span>Energy (Calories)</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">{displayValue(analysis.nutrition.energyKcal, ' kcal')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.energyKcal !== null ? `${Math.round((analysis.nutrition.energyKcal * 25) / 100)} kcal` : perServingValue('energyKcal', ' kcal')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{rdaPer100g.energy === null ? 'Not available' : `${rdaPer100g.energy}%`}</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Protein</td>
                        <td className="py-3 px-4 font-mono">{displayValue(analysis.nutrition.proteinG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.proteinG !== null ? `${((analysis.nutrition.proteinG * 25) / 100).toFixed(1)} g` : perServingValue('proteinG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.proteinG !== null ? `${Math.round((analysis.nutrition.proteinG / 54) * 100)}%` : 'Not available'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Carbohydrates</td>
                        <td className="py-3 px-4 font-mono">{displayValue(analysis.nutrition.carbohydratesG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.carbohydratesG !== null ? `${((analysis.nutrition.carbohydratesG * 25) / 100).toFixed(1)} g` : perServingValue('carbohydratesG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">—</td>
                      </tr>

                      <tr className="bg-rose-50/40">
                        <td className="py-3 px-4 pl-8 text-rose-950 font-semibold flex items-center gap-1.5">
                          <span>↳ Total Sugars</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">{displayValue(analysis.nutrition.totalSugarsG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-rose-900">
                          {isDemo && analysis.nutrition.totalSugarsG !== null ? `${((analysis.nutrition.totalSugarsG * 25) / 100).toFixed(1)} g` : perServingValue('totalSugarsG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-900">—</td>
                      </tr>

                      <tr className={isDemo ? 'bg-rose-50/70 border-l-4 border-rose-500' : ''}>
                        <td className="py-3 px-4 pl-10 text-rose-950 font-bold flex items-center gap-1.5">
                          <span>↳ of which Added Sugar</span>
                          {isDemo && <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">Watch</span>}
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-extrabold">{displayValue(analysis.nutrition.addedSugarsG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">
                          {isDemo && analysis.nutrition.addedSugarsG !== null ? `${((analysis.nutrition.addedSugarsG * 25) / 100).toFixed(1)} g` : perServingValue('addedSugarsG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">{rdaPer100g.addedSugar === null ? 'Not available' : `${rdaPer100g.addedSugar}%`}</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 pl-8 text-slate-700">↳ Dietary Fiber</td>
                        <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{displayValue(analysis.nutrition.dietaryFiberG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.dietaryFiberG !== null ? `${((analysis.nutrition.dietaryFiberG * 25) / 100).toFixed(1)} g` : perServingValue('dietaryFiberG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.dietaryFiberG !== null ? `${Math.round((analysis.nutrition.dietaryFiberG / 30) * 100)}%` : 'Not available'}
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Total Fat</td>
                        <td className="py-3 px-4 font-mono">{displayValue(analysis.nutrition.totalFatG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.totalFatG !== null ? `${((analysis.nutrition.totalFatG * 25) / 100).toFixed(1)} g` : perServingValue('totalFatG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.totalFatG !== null ? `${Math.round((analysis.nutrition.totalFatG / 67) * 100)}%` : 'Not available'}
                        </td>
                      </tr>

                      <tr className="bg-amber-50/40">
                        <td className="py-3 px-4 pl-8 text-amber-950">↳ Saturated Fat</td>
                        <td className="py-3 px-4 font-mono text-amber-950 font-semibold">{displayValue(analysis.nutrition.saturatedFatG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.saturatedFatG !== null ? `${((analysis.nutrition.saturatedFatG * 25) / 100).toFixed(1)} g` : perServingValue('saturatedFatG', ' g')}
                        </td>
                        <td className="py-3 px-4 font-mono text-amber-950">{rdaPer100g.saturatedFat === null ? 'Not available' : `${rdaPer100g.saturatedFat}%`}</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 pl-8 text-slate-700">↳ Trans Fat</td>
                        <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{displayValue(analysis.nutrition.transFatG, ' g')}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{isDemo ? '0.0 g' : perServingValue('transFatG', ' g')}</td>
                        <td className="py-3 px-4 font-mono text-emerald-700">Not available</td>
                      </tr>

                      <tr className={analysis.sodiumLevel === 'high' ? 'bg-rose-50/70 border-l-4 border-rose-500' : ''}>
                        <td className="py-3 px-4 font-bold flex items-center gap-1.5">
                          <span>Sodium</span>
                          {analysis.sodiumLevel === 'high' && (
                            <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">High Salt</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{sodiumOrSalt}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {isDemo && analysis.nutrition.sodiumMg !== null ? `${Math.round((analysis.nutrition.sodiumMg * 25) / 100)} mg` : servingSodiumOrSalt}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{rdaPer100g.sodium === null ? 'Not available' : `${rdaPer100g.sodium}%`}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 2: INGREDIENT BREAKDOWN */}
            {activeTab === 'ingredients' && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-slate-100 text-xs text-slate-600 flex items-center gap-2">
                  <InfoIcon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    {isDemo
                      ? <><strong>FSSAI Rule:</strong> Ingredients are mandated to be listed in descending order of weight at the time of manufacturing.</>
                      : 'Ingredient text is shown as supplied by Open Food Facts; percentages and classifications are not inferred.'}
                  </span>
                </div>

                {analysis.ingredients ? (
                  <div className="divide-y divide-slate-100">
                    {analysis.ingredients.map((item, idx) => (
                      <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                            {item.percentage !== undefined && (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono text-xs font-bold">
                                {item.percentage}%
                              </span>
                            )}
                          </div>
                          {item.note && <p className="text-xs text-slate-500 pl-7">{item.note}</p>}
                        </div>

                        <div className="pl-7 sm:pl-0">
                          {item.flag === 'alert' && <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold">High Caution</span>}
                          {item.flag === 'caution' && <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-semibold">Watch In Moderation</span>}
                          {item.flag === 'positive' && <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold">Nutritious Base</span>}
                          {item.flag === 'neutral' && <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">Standard Additive</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : analysis.ingredientText ? (
                  <p className="text-sm text-slate-700 leading-relaxed bg-white rounded-xl p-4 border border-slate-200">
                    {analysis.ingredientText}
                  </p>
                ) : (
                  <p className="text-sm text-slate-500 italic">Ingredients: Not available</p>
                )}
              </div>
            )}

            {/* TAB 3: INSIGHTS & METHODOLOGY */}
            {activeTab === 'insights' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {isDemo ? (
                    <>
                      <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                        <h4 className="font-bold text-emerald-950 text-sm mb-2 flex items-center gap-2">
                          <ShieldCheckIcon className="w-4 h-4 text-emerald-700" />
                          <span>FSSAI License Compliance</span>
                        </h4>
                        <p className="text-xs text-emerald-900 leading-relaxed">
                          License #{analysis.fssaiNumber} is registered under the Food Safety and Standards Authority of India (FSSAI). Mandatory front-pack green/brown symbol formatting and allergen declarations are certified.
                        </p>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                        <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                          <LeafIcon className="w-4 h-4 text-slate-600" />
                          <span>NOVA Processing Framework</span>
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Assigned to <strong>Group {analysis.novaGroup} ({analysis.novaLabel})</strong> based on the presence of industrial fractionation, leavening agents, and artificial flavor compounds not found in domestic kitchens.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                        <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                          <ShieldCheckIcon className="w-4 h-4 text-slate-600" />
                          <span>FSSAI License</span>
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">Not available in the Open Food Facts product data.</p>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                        <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                          <LeafIcon className="w-4 h-4 text-slate-600" />
                          <span>NOVA Classification</span>
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {analysis.novaGroup === null ? 'Not available' : `Group ${analysis.novaGroup} reported by Open Food Facts; not independently verified by FoodIQ.`}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-100/80 text-xs text-slate-600">
                  <span className="font-bold text-slate-800 block mb-1">FoodIQ Transparency Philosophy:</span>
                  {isDemo
                    ? 'FoodIQ is an educational, consumer-first initiative. We do not provide subjective reviews or accept promotional placement. All data shown is extracted directly from verifiable manufacturer declarations on product packaging.'
                    : 'FoodIQ presents the available product data without treating missing information as a negative result. Open Food Facts entries are community-submitted and are not independently verified by FoodIQ.'}
                </div>
              </div>
            )}
          </div>

          {/* FoodIQ Plus Roadmap Banner (Treating premium as future roadmap) */}
          <div className="mx-6 mb-6 sm:mx-8 sm:mb-8 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-900/50">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider font-bold">
                  Future Roadmap
                </span>
                <span className="text-xs font-bold text-slate-200">
                  FoodIQ Plus (In Development)
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl">
                Future Plus features may include saved products, preference filters, downloadable reports, and expanded comparisons.
              </p>
            </div>
            <a
              href="#freemium-roadmap"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-emerald-200 border border-white/10 whitespace-nowrap transition-colors self-start md:self-auto"
            >
              <span>View Free V1 vs. Roadmap</span>
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function formatRecordDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'date not available';
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function toProductAnalysisViewModel(product: OffProduct) {
  const resultView = offProductToResultView(product);
  const per100g = product.nutritionPer100g;
  const perServing = product.nutritionPerServing;
  const toMilligrams = (value: number | null | undefined) =>
    value === null || value === undefined ? null : Math.round(value * 1000);
  const nutrition = {
    energyKcal: per100g.energyKcal,
    proteinG: per100g.protein,
    carbohydratesG: per100g.carbohydrates,
    totalSugarsG: per100g.sugars,
    addedSugarsG: per100g.addedSugars,
    dietaryFiberG: per100g.fiber,
    totalFatG: per100g.fat,
    saturatedFatG: per100g.saturatedFat,
    transFatG: per100g.transFat,
    sodiumMg: resultView.nutrition.sodiumMg,
    saltG: per100g.salt,
  };
  const nutritionPerServing = perServing
    ? {
        energyKcal: perServing.energyKcal,
        proteinG: perServing.protein,
        carbohydratesG: perServing.carbohydrates,
        totalSugarsG: perServing.sugars,
        addedSugarsG: perServing.addedSugars,
        dietaryFiberG: perServing.fiber,
        totalFatG: perServing.fat,
        saturatedFatG: perServing.saturatedFat,
        transFatG: perServing.transFat,
        sodiumMg: toMilligrams(perServing.sodium),
        saltG: perServing.salt,
      }
    : null;
  const palmOilStatus = resultView.palmOil.detected === null
    ? 'unverified'
    : resultView.palmOil.detected
      ? 'present'
      : 'not-detected';

  return {
    source: 'open-food-facts',
    name: product.name,
    brand: resultView.brand,
    category: resultView.category,
    nutritionBasis: product.nutritionBasis ?? '100g',
    lastModifiedAt: product.lastModifiedAt ?? null,
    imageUrl: product.imageUrl,
    packSize: resultView.netQuantity,
    servingSize: resultView.servingSize,
    nutritionGrade: product.nutritionGrade,
    barcode: product.barcode,
    fssaiNumber: null,
    dietaryType: resultView.dietary,
    novaGroup: product.novaGroup,
    novaLabel: resultView.nova.label,
    frontOfPackRealityCheck: 'Open Food Facts product details are community-submitted and have not been independently verified by FoodIQ.',
    declaredAllergenNote: resultView.allergenNote,
    palmOilStatus,
    palmOilDetail: resultView.palmOil.detail,
    addedSugarLevel: resultView.sugarLevel,
    sodiumLevel: resultView.sodiumLevel,
    transFatFree: null,
    nutrition,
    nutritionPerServing,
    ingredients: resultView.ingredients,
    ingredientText: product.ingredients,
    labels: product.labels,
    sourceUrl: product.sourceUrl,
  };
}
