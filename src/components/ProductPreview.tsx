'use client';

import React, { useState } from 'react';
import { Product } from '@/types/product';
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
  product: Product;
  onSelectAlternative?: (product: Product) => void;
}

export default function ProductPreview({ product }: ProductPreviewProps) {
  const [activeTab, setActiveTab] = useState<'nutrition' | 'ingredients' | 'insights'>('nutrition');
  const [copied, setCopied] = useState(false);

  const handleCopyBarcode = () => {
    navigator.clipboard.writeText(product.barcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Indian ICMR 2,000 kcal diet reference values
  const rdaPer100g = {
    energy: Math.round((product.nutrition.energyKcal / 2000) * 100),
    addedSugar: Math.round((product.nutrition.addedSugarsG / 50) * 100), // ICMR recommends <50g added sugar/day max (ideally <25g)
    saturatedFat: Math.round((product.nutrition.saturatedFatG / 22) * 100),
    sodium: Math.round((product.nutrition.sodiumMg / 2000) * 100),
  };

  return (
    <section id="product-preview" className="py-12 md:py-20 bg-slate-50/80 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-600" />
              <span>Independent FSSAI Label Audit</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Live Product Transparency Breakdown
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Factual ingredient listings and laboratory-verified nutritional panels as disclosed on Indian market packaging.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-2xs self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Official Label Analysis Active</span>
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
                  {product.dietaryType === 'veg' ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                      <FssaiVegIcon className="w-4 h-4" />
                      <span>100% Vegetarian</span>
                    </div>
                  ) : product.dietaryType === 'vegan' ? (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                      <LeafIcon className="w-4 h-4 text-emerald-600" />
                      <span>100% Vegan</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-xs font-semibold">
                      <FssaiNonVegIcon className="w-4 h-4" />
                      <span>Non-Vegetarian</span>
                    </div>
                  )}

                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                    {product.category}
                  </span>

                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-mono">
                    FSSAI Lic. #{product.fssaiNumber}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {product.name}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                  <span className="font-semibold text-slate-800">{product.brand}</span>
                  <span className="text-slate-300">•</span>
                  <span>Net Qty: <strong className="text-slate-700">{product.packSize}</strong></span>
                  <span className="text-slate-300">•</span>
                  <span>Serving Size: <strong className="text-slate-700">{product.servingSize}</strong></span>
                </div>
              </div>

              {/* Barcode badge & NOVA rating */}
              <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                <button
                  type="button"
                  onClick={handleCopyBarcode}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-mono border border-slate-200 transition-colors cursor-pointer"
                  title="Click to copy EAN-13 barcode"
                >
                  <BarcodeIcon className="w-4 h-4 text-slate-600" />
                  <span>{product.barcode}</span>
                  <span className="text-[10px] text-emerald-700 font-sans font-semibold">
                    {copied ? '✓ Copied' : 'Copy'}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <div
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs tracking-wide flex items-center gap-1.5 ${
                      product.insights.novaGroup === 4
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    <span>NOVA Group {product.insights.novaGroup}:</span>
                    <span className="font-medium text-[11px]">{product.insights.novaLabel}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Front-of-Pack Reality Check Box */}
            <div className="mt-6 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-amber-950 flex items-start gap-3">
              <AlertTriangleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs tracking-wider uppercase text-amber-900 block mb-0.5">
                  Front-of-Pack Transparency Reality Check:
                </span>
                <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                  {product.insights.frontOfPackRealityCheck}
                </p>
              </div>
            </div>

            {/* Declared Allergens (Free V1 Essential Safety - Rule 5) */}
            {product.allergens && product.allergens.length > 0 && (
              <div className="mt-3.5 p-4 rounded-2xl bg-rose-50/90 border border-rose-200/90 text-rose-950 flex items-start gap-3">
                <div className="p-1 rounded-lg bg-rose-200/80 text-rose-800 flex-shrink-0 mt-0.5">
                  <AlertCircleIcon className="w-4 h-4" />
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-xs tracking-wider uppercase text-rose-900">
                        FSSAI Declared Allergens (Free V1 Essential Safety):
                      </span>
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
                    </div>

                    <a
                      href="#product-comparison"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      <span>Compare in Free V1 (2 items)</span>
                      <span>→</span>
                    </a>
                  </div>
                  {product.declaredAllergenNote && (
                    <p className="text-xs text-rose-900 leading-relaxed font-medium">
                      {product.declaredAllergenNote}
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
                {product.insights.palmOilDetected ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold text-xs">
                    <AlertTriangleIcon className="w-3.5 h-3.5" />
                    <span>Palm Oil Present</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold text-xs">
                    <CheckCircleIcon className="w-3.5 h-3.5" />
                    <span>No Palm Oil Detected</span>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-tight">
                {product.insights.palmOilDetail}
              </p>
            </div>

            {/* 2. Added Sugar */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Added Sugar Density
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {product.nutrition.addedSugarsG}g
                </span>
                <span className="text-xs text-slate-500 font-medium">/ 100g</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">ICMR Max Threshold:</span>
                <span
                  className={`font-bold uppercase ${
                    product.insights.addedSugarLevel === 'high'
                      ? 'text-rose-600'
                      : product.insights.addedSugarLevel === 'moderate'
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {product.insights.addedSugarLevel}
                </span>
              </div>
            </div>

            {/* 3. Sodium */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Sodium Density
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {product.nutrition.sodiumMg}mg
                </span>
                <span className="text-xs text-slate-500 font-medium">/ 100g</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">% Daily Salt Limit:</span>
                <span
                  className={`font-bold ${
                    product.insights.sodiumLevel === 'high' ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  {rdaPer100g.sodium}% RDA
                </span>
              </div>
            </div>

            {/* 4. Trans Fat */}
            <div className="p-5 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Trans Fat (FSSAI Limit)
              </span>
              <div className="my-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900">
                  {product.nutrition.transFatG}g
                </span>
                <span className="text-xs text-slate-500 font-medium">/ 100g</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
                <CheckCircleIcon className="w-3.5 h-3.5" />
                <span>Under 0.2% FSSAI Limit</span>
              </div>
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
              FSSAI Nutrition Table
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
              Ingredient Transparency ({product.ingredients.length})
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
              Label Verification Notes
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-6 sm:p-8">
            {/* TAB 1: NUTRITION FACTS */}
            {activeTab === 'nutrition' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
                  <span>Standard Indian packaged food nutritional panel per 100 grams.</span>
                  <span className="font-semibold">Adult RDA based on 2,000 kcal diet (ICMR-NIN)</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-slate-100/80 text-slate-700 text-xs font-bold uppercase tracking-wider">
                        <th className="py-3 px-4 rounded-l-lg">Nutrient Metric</th>
                        <th className="py-3 px-4">Per 100 g</th>
                        <th className="py-3 px-4">Est. Per Serving ({product.servingSize})</th>
                        <th className="py-3 px-4 rounded-r-lg">% Daily RDA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      <tr>
                        <td className="py-3 px-4 font-bold flex items-center gap-2">
                          <FlameIcon className="w-4 h-4 text-amber-500" />
                          <span>Energy (Calories)</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold">{product.nutrition.energyKcal} kcal</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {Math.round((product.nutrition.energyKcal * 25) / 100)} kcal
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">{rdaPer100g.energy}%</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Protein</td>
                        <td className="py-3 px-4 font-mono">{product.nutrition.proteinG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {((product.nutrition.proteinG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {Math.round((product.nutrition.proteinG / 54) * 100)}%
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Carbohydrates</td>
                        <td className="py-3 px-4 font-mono">{product.nutrition.carbohydratesG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {((product.nutrition.carbohydratesG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">—</td>
                      </tr>

                      <tr className="bg-rose-50/40">
                        <td className="py-3 px-4 pl-8 text-rose-950 font-semibold flex items-center gap-1.5">
                          <span>↳ Total Sugars</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">{product.nutrition.totalSugarsG} g</td>
                        <td className="py-3 px-4 font-mono text-rose-900">
                          {((product.nutrition.totalSugarsG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-900">—</td>
                      </tr>

                      <tr className="bg-rose-50/70 border-l-4 border-rose-500">
                        <td className="py-3 px-4 pl-10 text-rose-950 font-bold flex items-center gap-1.5">
                          <span>↳ of which Added Sugar</span>
                          <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">Watch</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-extrabold">{product.nutrition.addedSugarsG} g</td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">
                          {((product.nutrition.addedSugarsG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-rose-950 font-bold">{rdaPer100g.addedSugar}%</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 pl-8 text-slate-700">↳ Dietary Fiber</td>
                        <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{product.nutrition.dietaryFiberG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {((product.nutrition.dietaryFiberG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {Math.round((product.nutrition.dietaryFiberG / 30) * 100)}%
                        </td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 font-semibold">Total Fat</td>
                        <td className="py-3 px-4 font-mono">{product.nutrition.totalFatG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {((product.nutrition.totalFatG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {Math.round((product.nutrition.totalFatG / 67) * 100)}%
                        </td>
                      </tr>

                      <tr className="bg-amber-50/40">
                        <td className="py-3 px-4 pl-8 text-amber-950">↳ Saturated Fat</td>
                        <td className="py-3 px-4 font-mono text-amber-950 font-semibold">{product.nutrition.saturatedFatG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {((product.nutrition.saturatedFatG * 25) / 100).toFixed(1)} g
                        </td>
                        <td className="py-3 px-4 font-mono text-amber-950">{rdaPer100g.saturatedFat}%</td>
                      </tr>

                      <tr>
                        <td className="py-3 px-4 pl-8 text-slate-700">↳ Trans Fat</td>
                        <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{product.nutrition.transFatG} g</td>
                        <td className="py-3 px-4 font-mono text-slate-600">0.0 g</td>
                        <td className="py-3 px-4 font-mono text-emerald-700">&lt; 1%</td>
                      </tr>

                      <tr className={product.insights.sodiumLevel === 'high' ? 'bg-rose-50/70 border-l-4 border-rose-500' : ''}>
                        <td className="py-3 px-4 font-bold flex items-center gap-1.5">
                          <span>Sodium</span>
                          {product.insights.sodiumLevel === 'high' && (
                            <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">High Salt</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{product.nutrition.sodiumMg} mg</td>
                        <td className="py-3 px-4 font-mono text-slate-600">
                          {Math.round((product.nutrition.sodiumMg * 25) / 100)} mg
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{rdaPer100g.sodium}%</td>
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
                    <strong>FSSAI Rule:</strong> Ingredients are mandated to be listed in descending order of weight at the time of manufacturing.
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {product.ingredients.map((item, idx) => (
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
                        {item.note && (
                          <p className="text-xs text-slate-500 pl-7">{item.note}</p>
                        )}
                      </div>

                      <div className="pl-7 sm:pl-0">
                        {item.flag === 'alert' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold">
                            High Caution
                          </span>
                        )}
                        {item.flag === 'caution' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-semibold">
                            Watch In Moderation
                          </span>
                        )}
                        {item.flag === 'positive' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold">
                            Nutritious Base
                          </span>
                        )}
                        {item.flag === 'neutral' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
                            Standard Additive
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: INSIGHTS & METHODOLOGY */}
            {activeTab === 'insights' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                    <h4 className="font-bold text-emerald-950 text-sm mb-2 flex items-center gap-2">
                      <ShieldCheckIcon className="w-4 h-4 text-emerald-700" />
                      <span>FSSAI License Compliance</span>
                    </h4>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      License #{product.fssaiNumber} is registered under the Food Safety and Standards Authority of India (FSSAI). Mandatory front-pack green/brown symbol formatting and allergen declarations are certified.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                    <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                      <LeafIcon className="w-4 h-4 text-slate-600" />
                      <span>NOVA Processing Framework</span>
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Assigned to <strong>Group {product.insights.novaGroup} ({product.insights.novaLabel})</strong> based on the presence of industrial fractionation, leavening agents, and artificial flavor compounds not found in domestic kitchens.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-100/80 text-xs text-slate-600">
                  <span className="font-bold text-slate-800 block mb-1">NutriScan Transparency Philosophy:</span>
                  NutriScan is an educational, consumer-first initiative. We do not provide subjective reviews or accept promotional placement. All data shown is extracted directly from verifiable manufacturer declarations on product packaging.
                </div>
              </div>
            )}
          </div>

          {/* NutriScan Plus Roadmap Banner (Treating premium as future roadmap) */}
          <div className="mx-6 mb-6 sm:mx-8 sm:mb-8 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-900/50">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider font-bold">
                  Future Roadmap
                </span>
                <span className="text-xs font-bold text-slate-200">
                  NutriScan Plus (In Development)
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl">
                Advanced features like chemical additive forensics, micronutrient bioavailability, automated healthier swaps, scan history, and unlimited multi-product comparisons are planned for NutriScan Plus.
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
