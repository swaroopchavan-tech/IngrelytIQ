'use client';

import React, { ReactNode, useState } from 'react';
import { ProductResultView } from '@/lib/result-view';
import { MISSING_DASH, MISSING_LABEL, NOT_PRESENT_LABEL } from '@/lib/format';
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
  ExternalLinkIcon,
} from './Icons';

interface ProductResultCardProps {
  view: ProductResultView;
  footer?: ReactNode;
}

type Tab = 'nutrition' | 'ingredients' | 'insights';

function display(value: number | null, unit: string): string {
  return value === null || value === undefined ? MISSING_DASH : `${value} ${unit}`;
}

function percentOf(value: number | null, reference: number): string {
  return value === null || value === undefined ? MISSING_DASH : `${Math.round((value / reference) * 100)}%`;
}

function perServing(value: number | null, factor: number | null, decimals: number, unit: string): string {
  if (value === null || factor === null) return '—';
  return `${(value * factor).toFixed(decimals)} ${unit}`;
}

export default function ProductResultCard({ view, footer }: ProductResultCardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('nutrition');
  const [copied, setCopied] = useState(false);
  const n = view.nutrition;
  const factor = view.servingFactor;
  const hasMissingNutrition = Object.values(n).some((v) => v === null);

  const handleCopyBarcode = () => {
    navigator.clipboard.writeText(view.barcode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tabClass = (tab: Tab) =>
    `py-4 font-bold text-sm border-b-2 transition-all cursor-pointer ${
      activeTab === tab ? 'border-emerald-600 text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-800'
    }`;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden text-left">
      {/* Top Bar: Brand, Category, Barcode, FSSAI */}
      <div className="p-6 sm:p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50/50 via-white to-emerald-50/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex gap-4 min-w-0">
            {view.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={view.imageUrl}
                alt={view.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-contain bg-white border border-slate-200 flex-shrink-0"
              />
            )}
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                {view.dietary === 'veg' ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                    <FssaiVegIcon className="w-4 h-4" />
                    <span>100% Vegetarian</span>
                  </div>
                ) : view.dietary === 'vegan' ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-900 text-xs font-semibold">
                    <LeafIcon className="w-4 h-4 text-emerald-600" />
                    <span>100% Vegan</span>
                  </div>
                ) : view.dietary === 'non-veg' ? (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-300 rounded-lg text-amber-900 text-xs font-semibold">
                    <FssaiNonVegIcon className="w-4 h-4" />
                    <span>Non-Vegetarian</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-slate-600 text-xs font-semibold">
                    <span>Vegetarian status: Unknown</span>
                  </div>
                )}

                {view.category && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                    {view.category}
                  </span>
                )}

                {view.fssaiNumber && (
                  <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 text-xs font-mono">
                    FSSAI Lic. #{view.fssaiNumber}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{view.name}</h3>

              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">{view.brand ?? 'Brand unknown'}</span>
                <span className="text-slate-300">•</span>
                <span>
                  Net Qty: <strong className="text-slate-700">{view.netQuantity ?? 'Unknown'}</strong>
                </span>
                <span className="text-slate-300">•</span>
                <span>
                  Serving Size: <strong className="text-slate-700">{view.servingSize ?? 'Unknown'}</strong>
                </span>
              </div>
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
              <span>{view.barcode}</span>
              <span className="text-[10px] text-emerald-700 font-sans font-semibold">{copied ? '✓ Copied' : 'Copy'}</span>
            </button>

            {view.nova.group !== null ? (
              <div
                className={`px-3 py-1.5 rounded-xl font-bold text-xs tracking-wide flex items-center gap-1.5 ${
                  view.nova.group === 4
                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                }`}
              >
                <span>NOVA Group {view.nova.group}:</span>
                <span className="font-medium text-[11px]">{view.nova.label ?? 'Processing level'}</span>
              </div>
            ) : (
              <span className="text-xs text-slate-500 italic">NOVA group: Information unavailable</span>
            )}
          </div>
        </div>

        {/* Front-of-Pack Reality Check Box */}
        {view.frontOfPackNote && (
          <div className="mt-6 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-amber-950 flex items-start gap-3">
            <AlertTriangleIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-xs tracking-wider uppercase text-amber-900 block mb-0.5">
                Front-of-Pack Transparency Reality Check:
              </span>
              <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">{view.frontOfPackNote}</p>
            </div>
          </div>
        )}

        {/* Declared Allergens */}
        {view.allergens.length > 0 ? (
          <div className="mt-3.5 p-4 rounded-2xl bg-rose-50/90 border border-rose-200/90 text-rose-950 flex items-start gap-3">
            <div className="p-1 rounded-lg bg-rose-200/80 text-rose-800 flex-shrink-0 mt-0.5">
              <AlertCircleIcon className="w-4 h-4" />
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-xs tracking-wider uppercase text-rose-900">Declared Allergens:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {view.allergens.map((alg, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-rose-200 text-rose-950 text-xs font-bold font-mono">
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
              {view.allergenNote && <p className="text-xs text-rose-900 leading-relaxed font-medium">{view.allergenNote}</p>}
            </div>
          </div>
        ) : (
          <div className="mt-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            No allergens are listed for this product in Open Food Facts.
          </div>
        )}
      </div>

      {/* 4 Quick Transparency Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 border-b border-slate-100 bg-white">
        {/* 1. Palm Oil */}
        <div className="p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Palm Oil / Industrial Fat</span>
          <div className="my-2">
            {view.palmOil.detected === null ? (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-bold text-xs">
                <span>Unknown</span>
              </div>
            ) : view.palmOil.detected ? (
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
            {view.palmOil.detail ?? 'Ingredient information unavailable.'}
          </p>
        </div>

        {/* 2. Added Sugar */}
        <div className="p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Added Sugar Density</span>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">
              {n.addedSugars === null ? MISSING_DASH : `${n.addedSugars}g`}
            </span>
            {n.addedSugars !== null && <span className="text-xs text-slate-500 font-medium">/ 100g</span>}
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">ICMR Max Threshold:</span>
            <span
              className={`font-bold uppercase ${
                view.sugarLevel === 'high'
                  ? 'text-rose-600'
                  : view.sugarLevel === 'moderate'
                  ? 'text-amber-600'
                  : view.sugarLevel === 'low'
                  ? 'text-emerald-600'
                  : 'text-slate-500'
              }`}
            >
              {view.sugarLevel ?? 'Unknown'}
            </span>
          </div>
        </div>

        {/* 3. Sodium */}
        <div className="p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sodium Density</span>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">{n.sodiumMg === null ? MISSING_DASH : `${n.sodiumMg}mg`}</span>
            {n.sodiumMg !== null && <span className="text-xs text-slate-500 font-medium">/ 100g</span>}
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-slate-500">% Daily Salt Limit:</span>
            <span className={`font-bold ${view.sodiumLevel === 'high' ? 'text-rose-600' : 'text-emerald-600'}`}>
              {percentOf(n.sodiumMg, 2000)} RDA
            </span>
          </div>
        </div>

        {/* 4. Trans Fat */}
        <div className="p-5 flex flex-col justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Trans Fat (FSSAI Limit)</span>
          <div className="my-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black text-slate-900">{n.transFat === null ? MISSING_DASH : `${n.transFat}g`}</span>
            {n.transFat !== null && <span className="text-xs text-slate-500 font-medium">/ 100g</span>}
          </div>
          {n.transFat === null ? (
            <div className="text-[11px] text-slate-500">{MISSING_LABEL}</div>
          ) : n.transFat < 0.2 ? (
            <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
              <CheckCircleIcon className="w-3.5 h-3.5" />
              <span>Under 0.2g FSSAI Limit</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-[11px] text-rose-700 font-semibold">
              <AlertTriangleIcon className="w-3.5 h-3.5" />
              <span>At or above 0.2g FSSAI Limit</span>
            </div>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200 bg-slate-50/60 px-6 sm:px-8 flex space-x-6 overflow-x-auto">
        <button type="button" onClick={() => setActiveTab('nutrition')} className={tabClass('nutrition')}>
          Nutrition Table
        </button>
        <button type="button" onClick={() => setActiveTab('ingredients')} className={tabClass('ingredients')}>
          Ingredients ({view.ingredients.length})
        </button>
        <button type="button" onClick={() => setActiveTab('insights')} className={tabClass('insights')}>
          Label Notes
        </button>
      </div>

      {/* Tab Body */}
      <div className="p-6 sm:p-8">
        {/* TAB 1: NUTRITION FACTS */}
        {activeTab === 'nutrition' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
              <span>Nutritional panel per 100 grams as reported in the product data.</span>
              <span className="font-semibold">Adult RDA based on 2,000 kcal diet (ICMR-NIN)</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 text-slate-700 text-xs font-bold uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-l-lg">Nutrient Metric</th>
                    <th className="py-3 px-4">Per 100 g</th>
                    <th className="py-3 px-4">
                      {view.servingSize && factor !== null ? `Est. Per Serving (${view.servingSize})` : 'Per Serving'}
                    </th>
                    <th className="py-3 px-4 rounded-r-lg">% Daily RDA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  <tr>
                    <td className="py-3 px-4 font-bold flex items-center gap-2">
                      <FlameIcon className="w-4 h-4 text-amber-500" />
                      <span>Energy (Calories)</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold">{display(n.energyKcal, 'kcal')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.energyKcal, factor, 0, 'kcal')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {percentOf(n.energyKcal, 2000)}
                    </td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-semibold">Protein</td>
                    <td className="py-3 px-4 font-mono">{display(n.protein, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.protein, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{percentOf(n.protein, 54)}</td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-semibold">Carbohydrates</td>
                    <td className="py-3 px-4 font-mono">{display(n.carbohydrates, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.carbohydrates, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">—</td>
                  </tr>

                  <tr className="bg-rose-50/40">
                    <td className="py-3 px-4 pl-8 text-rose-950 font-semibold">↳ Total Sugars</td>
                    <td className="py-3 px-4 font-mono text-rose-950 font-bold">{display(n.totalSugars, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-rose-900">{perServing(n.totalSugars, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-rose-900">—</td>
                  </tr>

                  <tr className="bg-rose-50/70 border-l-4 border-rose-500">
                    <td className="py-3 px-4 pl-10 text-rose-950 font-bold flex items-center gap-1.5">
                      <span>↳ of which Added Sugar</span>
                      {view.sugarLevel === 'high' && (
                        <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">Watch</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-rose-950 font-extrabold">{display(n.addedSugars, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-rose-950 font-bold">{perServing(n.addedSugars, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-rose-950 font-bold">{percentOf(n.addedSugars, 50)}</td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 pl-8 text-slate-700">↳ Dietary Fiber</td>
                    <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{display(n.fiber, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.fiber, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{percentOf(n.fiber, 30)}</td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 font-semibold">Total Fat</td>
                    <td className="py-3 px-4 font-mono">{display(n.totalFat, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.totalFat, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{percentOf(n.totalFat, 67)}</td>
                  </tr>

                  <tr className="bg-amber-50/40">
                    <td className="py-3 px-4 pl-8 text-amber-950">↳ Saturated Fat</td>
                    <td className="py-3 px-4 font-mono text-amber-950 font-semibold">{display(n.saturatedFat, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.saturatedFat, factor, 1, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-amber-950">{percentOf(n.saturatedFat, 22)}</td>
                  </tr>

                  <tr>
                    <td className="py-3 px-4 pl-8 text-slate-700">↳ Trans Fat</td>
                    <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{display(n.transFat, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.transFat, factor, 2, 'g')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">—</td>
                  </tr>

                  <tr className={view.sodiumLevel === 'high' ? 'bg-rose-50/70 border-l-4 border-rose-500' : ''}>
                    <td className="py-3 px-4 font-bold flex items-center gap-1.5">
                      <span>Sodium</span>
                      {view.sodiumLevel === 'high' && (
                        <span className="text-[10px] uppercase px-1.5 py-0.2 rounded bg-rose-200 text-rose-900">High Salt</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{display(n.sodiumMg, 'mg')}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{perServing(n.sodiumMg, factor, 0, 'mg')}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{percentOf(n.sodiumMg, 2000)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {hasMissingNutrition && (
              <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1.5">
                <InfoIcon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Values shown as {MISSING_DASH} are {MISSING_LABEL.toLowerCase()}.</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INGREDIENTS */}
        {activeTab === 'ingredients' && (
          <div className="space-y-4">
            {view.ingredients.length === 0 ? (
              <div className="p-3.5 rounded-xl bg-slate-100 text-xs text-slate-600 flex items-center gap-2">
                <InfoIcon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                <span>
                  {view.ingredientsStatus === 'confirmed_absent'
                    ? `${NOT_PRESENT_LABEL} — no ingredients are listed for this product per reliable source data.`
                    : `${MISSING_LABEL}.`}
                </span>
              </div>
            ) : (
              <>
                <div className="p-3.5 rounded-xl bg-slate-100 text-xs text-slate-600 flex items-center gap-2">
                  <InfoIcon className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  <span>
                    <strong>FSSAI Rule:</strong> Ingredients are mandated to be listed in descending order of weight at the time of manufacturing.
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {view.ingredients.map((item, idx) => (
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
                        {item.flag === 'alert' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold">High Caution</span>
                        )}
                        {item.flag === 'caution' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-semibold">Watch In Moderation</span>
                        )}
                        {item.flag === 'positive' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold">Nutritious Base</span>
                        )}
                        {item.flag === 'neutral' && (
                          <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">Standard Additive</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: LABEL NOTES */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <h4 className="font-bold text-emerald-950 text-sm mb-2 flex items-center gap-2">
                  <ShieldCheckIcon className="w-4 h-4 text-emerald-700" />
                  <span>FSSAI Licence</span>
                </h4>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  {view.fssaiNumber
                    ? `Licence #${view.fssaiNumber} is printed on the product label.`
                    : 'FSSAI licence number: information unavailable in the product data.'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                  <LeafIcon className="w-4 h-4 text-slate-600" />
                  <span>NOVA Processing Level</span>
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {view.nova.group !== null
                    ? `Group ${view.nova.group}${view.nova.label ? ` (${view.nova.label})` : ''} as recorded in the product data.`
                    : 'NOVA group: information unavailable in the product data.'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-slate-200 md:col-span-2">
                <h4 className="font-bold text-slate-900 text-sm mb-2 flex items-center gap-2">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                  <span>Labels & Certifications</span>
                </h4>
                {view.labels.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {view.labels.map((label, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                        {label}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No labels or certifications are listed in the product data.</p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100/80 text-xs text-slate-600">
              <span className="font-bold text-slate-800 block mb-1">IngrelytIQ Transparency Philosophy:</span>
              IngrelytIQ is an educational, consumer-first initiative. We do not provide subjective reviews or accept promotional placement. Figures shown are taken from the product data and are not independently verified.
            </div>
          </div>
        )}
      </div>

      {sourceAttribution(view.sourceUrl)}
      {footer}
    </div>
  );
}

function sourceAttribution(sourceUrl: string | null) {
  if (!sourceUrl) return null;
  return (
    <div className="px-6 sm:px-8 pb-6 text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5">
      <span>Product data from Open Food Facts (ODbL).</span>
      <a
        href={sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
      >
        <span>View source</span>
        <ExternalLinkIcon className="w-3 h-3" />
      </a>
    </div>
  );
}
