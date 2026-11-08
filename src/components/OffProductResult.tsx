'use client';

import React from 'react';
import { OffProduct } from '@/lib/open-food-facts';
import {
  BarcodeIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  AlertCircleIcon,
  InfoIcon,
  LeafIcon,
  ExternalLinkIcon,
} from './Icons';

interface OffProductResultProps {
  product: OffProduct;
}

function NutrientRow({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  const display = value !== null ? `${value.toLocaleString()}` : '—';
  const isMissing = value === null;
  return (
    <tr className={isMissing ? 'opacity-50' : ''}>
      <td className="py-2.5 px-4 font-semibold text-slate-700 text-sm">{label}</td>
      <td className="py-2.5 px-4 font-mono text-sm text-slate-900">
        {display}
        {value !== null && <span className="text-slate-500 ml-1 text-xs">{unit}</span>}
      </td>
    </tr>
  );
}

export default function OffProductResult({ product }: OffProductResultProps) {
  const n = product.nutritionPer100g;
  const hasNutritionData = Object.values(n).some((v) => v !== null);

  return (
    <div className="space-y-4 text-left">
      {/* Product header with image */}
      <div className="flex gap-4">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-24 h-24 rounded-xl object-cover border border-slate-200 flex-shrink-0"
          />
        ) : (
          <div className="w-24 h-24 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0">
            <InfoIcon className="w-8 h-8 text-slate-300" />
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <h4 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight">
            {product.name}
          </h4>
          <p className="text-sm text-slate-600 font-semibold">{product.brand}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100">
              <BarcodeIcon className="w-3 h-3" />
              {product.barcode}
            </span>
            <span>•</span>
            <span>{product.quantity}</span>
          </div>
        </div>
      </div>

      {/* Grade badges */}
      <div className="flex flex-wrap gap-2">
        {product.nutritionGrade && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase">
            Nutri-Score: {product.nutritionGrade.toUpperCase()}
          </span>
        )}
        {product.novaGroup !== null && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
            NOVA Group {product.novaGroup}
          </span>
        )}
        {!product.nutritionGrade && product.novaGroup === null && (
          <span className="text-xs text-slate-400 italic">No nutrition grade or NOVA classification available</span>
        )}
      </div>

      {/* Allergens */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <AlertCircleIcon className="w-4 h-4 text-rose-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-rose-800">Allergens</span>
        </div>
        {product.allergens.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {product.allergens.map((a, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 text-xs font-bold">
                {a}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">No allergens declared in the database for this product.</p>
        )}
      </div>

      {/* Labels */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <LeafIcon className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Labels & Certifications</span>
        </div>
        {product.labels.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {product.labels.map((l, i) => (
              <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {l}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">No labels or certifications listed in the database for this product.</p>
        )}
      </div>

      {/* Ingredients */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <InfoIcon className="w-4 h-4 text-slate-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Ingredients</span>
        </div>
        {product.ingredients ? (
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100">
            {product.ingredients}
          </p>
        ) : (
          <p className="text-xs text-slate-500 italic">Ingredients list not available for this product in the Open Food Facts database.</p>
        )}
      </div>

      {/* Nutrition facts table */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5">
          <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Nutrition Facts (per 100g)</span>
        </div>
        {hasNutritionData ? (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-100/80 text-slate-600 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-2 px-4">Nutrient</th>
                  <th className="py-2 px-4">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <NutrientRow label="Energy" value={n.energyKcal} unit="kcal" />
                <NutrientRow label="Fat" value={n.fat} unit="g" />
                <NutrientRow label="  ↳ Saturated Fat" value={n.saturatedFat} unit="g" />
                <NutrientRow label="Carbohydrates" value={n.carbohydrates} unit="g" />
                <NutrientRow label="  ↳ Sugars" value={n.sugars} unit="g" />
                <NutrientRow label="Protein" value={n.protein} unit="g" />
                <NutrientRow label="Salt" value={n.salt} unit="g" />
                <NutrientRow label="Sodium" value={n.sodium} unit="mg" />
                <NutrientRow label="Fiber" value={n.fiber} unit="g" />
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">Nutrition data not available for this product in the Open Food Facts database.</p>
        )}
        {hasNutritionData && (
          <p className="text-[10px] text-slate-400 mt-1">
            Some values may show as &ldquo;—&rdquo; if that nutrient was not reported. Values are sourced from Open Food Facts contributors and may not be independently verified.
          </p>
        )}
      </div>

      {/* Source link */}
      <div className="pt-1">
        <a
          href={product.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 transition-colors"
        >
          <span>View full product details on Open Food Facts</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
