'use client';

import React, { useState } from 'react';
import { Product, FREE_COMPARISON_LIMIT } from '@/types/product';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';
import {
  FssaiVegIcon,
  FssaiNonVegIcon,
  LeafIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  FlameIcon,
  ShieldCheckIcon,
} from './Icons';

interface ProductComparisonProps {
  initialProductA?: Product;
  initialProductB?: Product;
}

export default function ProductComparison({
  initialProductA = SAMPLE_PRODUCTS[0],
  initialProductB = SAMPLE_PRODUCTS[1],
}: ProductComparisonProps) {
  const [productA, setProductA] = useState<Product>(initialProductA);
  const [productB, setProductB] = useState<Product>(initialProductB);

  return (
    <section id="product-comparison" className="py-16 md:py-24 bg-white border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-600" />
              <span>Free V1 Feature • Up to {FREE_COMPARISON_LIMIT} Products</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Side-by-Side Product Comparison
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-2xl">
              Compare nutritional facts, palm oil presence, and declared allergens across Indian packaged foods to find what fits your household best.
            </p>
          </div>

          <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl flex items-center gap-2 self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Active Comparison Slot: 2 / {FREE_COMPARISON_LIMIT} (Free V1 Limit)</span>
          </div>
        </div>

        {/* Comparison Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* SLOT 1: Product A */}
          <div className="bg-slate-50/80 rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold font-mono text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-lg">
                  Product A (Free Slot 1)
                </span>
                {productA.dietaryType === 'veg' ? (
                  <FssaiVegIcon />
                ) : productA.dietaryType === 'vegan' ? (
                  <LeafIcon className="w-4 h-4 text-emerald-600" />
                ) : (
                  <FssaiNonVegIcon />
                )}
              </div>

              {/* Product Selector Dropdown */}
              <label htmlFor="select-product-a" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Select Product:
              </label>
              <select
                id="select-product-a"
                value={productA.id}
                onChange={(e) => {
                  const match = SAMPLE_PRODUCTS.find((p) => p.id === e.target.value);
                  if (match) setProductA(match);
                }}
                className="w-full mb-4 p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SAMPLE_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.brand})
                  </option>
                ))}
              </select>

              <h4 className="font-extrabold text-slate-900 text-lg leading-snug">
                {productA.name}
              </h4>
              <p className="text-xs text-slate-500 mb-4">{productA.brand} • {productA.packSize}</p>

              {/* Declared Allergens (Always Free & Visible) */}
              <div className="p-3 bg-white rounded-2xl border border-slate-200 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block mb-1">
                  Declared Allergens (FSSAI):
                </span>
                <div className="flex flex-wrap gap-1">
                  {productA.allergens.map((alg, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-rose-50 text-rose-900 font-semibold border border-rose-100">
                      {alg}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metrics Table */}
              <div className="space-y-2 text-xs divide-y divide-slate-100">
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Energy (per 100g):</span>
                  <span className="font-mono font-bold text-slate-900">{productA.nutrition.energyKcal} kcal</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Added Sugar:</span>
                  <span className="font-mono font-bold text-slate-900">{productA.nutrition.addedSugarsG} g</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Sodium:</span>
                  <span className="font-mono font-bold text-slate-900">{productA.nutrition.sodiumMg} mg</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Palm Oil:</span>
                  <span className={`font-bold ${productA.insights.palmOilDetected ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {productA.insights.palmOilDetected ? '⚠ Detected' : '✓ None'}
                  </span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Saturated Fat:</span>
                  <span className="font-mono font-bold text-slate-900">{productA.nutrition.saturatedFatG} g</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Protein:</span>
                  <span className="font-mono font-bold text-slate-900">{productA.nutrition.proteinG} g</span>
                </div>
              </div>
            </div>
          </div>

          {/* SLOT 2: Product B */}
          <div className="bg-slate-50/80 rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold font-mono text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-lg">
                  Product B (Free Slot 2)
                </span>
                {productB.dietaryType === 'veg' ? (
                  <FssaiVegIcon />
                ) : productB.dietaryType === 'vegan' ? (
                  <LeafIcon className="w-4 h-4 text-emerald-600" />
                ) : (
                  <FssaiNonVegIcon />
                )}
              </div>

              {/* Product Selector Dropdown */}
              <label htmlFor="select-product-b" className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Select Product:
              </label>
              <select
                id="select-product-b"
                value={productB.id}
                onChange={(e) => {
                  const match = SAMPLE_PRODUCTS.find((p) => p.id === e.target.value);
                  if (match) setProductB(match);
                }}
                className="w-full mb-4 p-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SAMPLE_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.brand})
                  </option>
                ))}
              </select>

              <h4 className="font-extrabold text-slate-900 text-lg leading-snug">
                {productB.name}
              </h4>
              <p className="text-xs text-slate-500 mb-4">{productB.brand} • {productB.packSize}</p>

              {/* Declared Allergens (Always Free & Visible) */}
              <div className="p-3 bg-white rounded-2xl border border-slate-200 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 block mb-1">
                  Declared Allergens (FSSAI):
                </span>
                <div className="flex flex-wrap gap-1">
                  {productB.allergens.map((alg, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-rose-50 text-rose-900 font-semibold border border-rose-100">
                      {alg}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metrics Table */}
              <div className="space-y-2 text-xs divide-y divide-slate-100">
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Energy (per 100g):</span>
                  <span className="font-mono font-bold text-slate-900">{productB.nutrition.energyKcal} kcal</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Added Sugar:</span>
                  <span className="font-mono font-bold text-slate-900">{productB.nutrition.addedSugarsG} g</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Sodium:</span>
                  <span className="font-mono font-bold text-slate-900">{productB.nutrition.sodiumMg} mg</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Palm Oil:</span>
                  <span className={`font-bold ${productB.insights.palmOilDetected ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {productB.insights.palmOilDetected ? '⚠ Detected' : '✓ None'}
                  </span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Saturated Fat:</span>
                  <span className="font-mono font-bold text-slate-900">{productB.nutrition.saturatedFatG} g</span>
                </div>
                <div className="pt-2 flex justify-between">
                  <span className="text-slate-500">Protein:</span>
                  <span className="font-mono font-bold text-slate-900">{productB.nutrition.proteinG} g</span>
                </div>
              </div>
            </div>
          </div>

          {/* SLOT 3: NutriScan Plus (Future Roadmap Teaser) */}
          <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 flex flex-col justify-between border border-emerald-900/60 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/10 rounded-full blur-2xl pointer-events-none" />

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold font-mono text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                  Slot 3 • Future Roadmap
                </span>
                <span className="text-xs text-slate-400 font-mono">NutriScan Plus</span>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-emerald-400 mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>

              <h4 className="font-extrabold text-xl text-white mb-2">
                Multi-Product Comparison (3+ Items)
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                Free V1 supports 2 items side-by-side. Our upcoming <strong>NutriScan Plus</strong> tier will introduce unlimited product comparisons, automated healthier alternative swaps, and deep nutrient scores.
              </p>

              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✦</span>
                  <span>Unlimited multi-product matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✦</span>
                  <span>Automated AI healthier alternatives</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✦</span>
                  <span>Personalized allergen alert profiles</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400">✦</span>
                  <span>Export comparison PDF report</span>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800 text-[11px] text-slate-400">
              Roadmap feature • No payment or signup required today.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
