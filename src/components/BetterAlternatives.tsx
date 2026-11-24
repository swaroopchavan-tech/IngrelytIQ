'use client';

import React, { useEffect, useState } from 'react';
import type { OffProduct } from '@/lib/open-food-facts';
import { searchCategoryProducts } from '@/lib/open-food-facts';
import { toProductAnalysisViewModel } from '@/lib/product-analysis';
import {
  buildAlternativeRecommendations,
  getIngredientListing,
  getRecommendationCategoryTag,
  getReportedAllergens,
  type AlternativeMetricComparison,
  type AlternativeRecommendation,
} from '@/lib/product-recommendations';
import { AlertCircleIcon, BarcodeIcon, CheckCircleIcon, ExternalLinkIcon, SparklesIcon } from './Icons';

interface BetterAlternativesProps {
  product: OffProduct;
  onSelectAlternative: (product: OffProduct) => void;
}

type RecommendationState =
  | { productKey: string; type: 'ready'; recommendations: AlternativeRecommendation[] }
  | { productKey: string; type: 'error'; message: string };

export default function BetterAlternatives({ product, onSelectAlternative }: BetterAlternativesProps) {
  const categoryTag = getRecommendationCategoryTag(product);
  const nutritionBasis = toProductAnalysisViewModel(product).nutritionBasis;
  const productKey = product.barcode || product.name;
  const [state, setState] = useState<RecommendationState | null>(null);

  useEffect(() => {
    if (!categoryTag) return;

    let active = true;
    void searchCategoryProducts(categoryTag)
      .then((result) => {
        if (!active) return;
        if (result.status === 'error' || result.status === 'unavailable') {
          setState({
            productKey,
            type: 'error',
            message: result.message || 'Open Food Facts category search is temporarily unavailable.',
          });
          return;
        }

        setState({
          productKey,
          type: 'ready',
          recommendations: buildAlternativeRecommendations(product, result.products, categoryTag),
        });
      })
      .catch((error: unknown) => {
        if (!active) return;
        setState({
          productKey,
          type: 'error',
          message: error instanceof Error
            ? `Alternative search failed: ${error.message}`
            : 'Alternative search failed. Please try again later.',
        });
      });

    return () => {
      active = false;
    };
  }, [categoryTag, product, productKey]);

  const currentState = state?.productKey === productKey ? state : null;

  return (
    <section className="mt-8 rounded-3xl border border-teal-200 bg-white p-5 shadow-lg shadow-slate-900/[0.04] sm:p-7 md:mt-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-teal-800">
            <SparklesIcon className="h-3.5 w-3.5" />
            Reported nutrition comparison
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Looking for a better alternative?
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            We compare same-category Open Food Facts records with enough reported nutrition data. A recommendation means the available label data compares favourably on selected nutrients—not that it is universally healthier.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          Category: {product.category === 'Uncategorized' ? 'Not reported' : product.category || 'Not reported'}
        </span>
      </div>

      <div className="mb-6 grid gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-xs leading-5 text-emerald-950 sm:grid-cols-2">
        <p>
          <strong>How to read this:</strong> Values are compared per {nutritionBasis === '100ml' ? '100 ml' : '100 g'} only. Lower is not automatically better for every nutrient; this is a label comparison, not a medical assessment.
        </p>
        <p>
          Ingredient presence does not establish quantity or exposure. Additive functions and condition-specific guidance are not inferred without supporting evidence. People avoiding a food allergen should check both products&apos; declarations; missing data does not establish allergen-free status.
        </p>
      </div>

      {!categoryTag ? (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm font-semibold text-slate-700" role="status">
          No same-category records are available for comparison.
        </p>
      ) : currentState === null ? (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm text-slate-600" role="status">
          Checking same-category Open Food Facts records for comparable nutrition data…
        </p>
      ) : currentState.type === 'error' ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-5 text-sm text-amber-900" role="status">
          {currentState.message}
        </p>
      ) : currentState.recommendations.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-sm font-semibold text-slate-700" role="status">
          No same-category record met the minimum comparison requirements.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {currentState.recommendations.map((recommendation) => (
            <AlternativeCard
              key={recommendation.product.barcode}
              originalProduct={product}
              recommendation={recommendation}
              onSelectAlternative={onSelectAlternative}
            />
          ))}
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
        <ExternalLinkIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
        Alternative candidates and their available nutrient values are reported by Open Food Facts, a community-maintained database. The current product uses the source shown in its analysis. IngrelytIQ does not accept sponsored placement.
      </p>
    </section>
  );
}

function AlternativeCard({
  originalProduct,
  recommendation,
  onSelectAlternative,
}: {
  originalProduct: OffProduct;
  recommendation: AlternativeRecommendation;
  onSelectAlternative: (product: OffProduct) => void;
}) {
  const product = recommendation.product;
  const originalIngredients = getIngredientListing(originalProduct);
  const alternativeIngredients = getIngredientListing(product);
  const originalAllergens = getReportedAllergens(originalProduct);
  const alternativeAllergens = getReportedAllergens(product);
  const sourceUrl = product.sourceUrl;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-start gap-4 border-b border-slate-100 p-4 sm:p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl ?? undefined}
          alt={`${product.name} product`}
          className="h-20 w-20 flex-shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1 sm:h-24 sm:w-24"
        />
        <div className="min-w-0 flex-1">
          <span className="mb-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-emerald-700">
            <CheckCircleIcon className="h-3.5 w-3.5" />
            Data-supported option
          </span>
          <h3 className="text-base font-extrabold leading-snug text-slate-900">{product.name}</h3>
          <p className="mt-1 text-sm text-slate-600">
            {product.brand === 'Unknown Brand' ? 'Brand not reported' : product.brand}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {product.category === 'Uncategorized' ? 'Category not reported' : product.category}
          </p>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-800 underline decoration-teal-300 underline-offset-2 hover:text-teal-950"
          >
            Open Food Facts source
            <ExternalLinkIcon className="h-3 w-3" />
          </a>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <p className="rounded-xl bg-emerald-50 px-3.5 py-3 text-xs leading-5 text-emerald-950">
          <strong>Why it was selected:</strong> Lower reported {recommendation.lowerPriorityMetrics.join(' and ').toLowerCase()} per {recommendation.nutritionBasis === '100ml' ? '100 ml' : '100 g'}, with no higher values among comparable sugar, saturated-fat, sodium/salt, and trans-fat measures used for selection.
        </p>

        {recommendation.higherMetrics.length > 0 && (
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-600">
            <AlertCircleIcon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-amber-600" />
            <span><strong>Other higher reported values:</strong> {recommendation.higherMetrics.join(', ')}. These are differences, not an overall health ranking.</span>
          </p>
        )}
        {recommendation.missingMetrics.length > 0 && (
          <p className="mt-2 text-xs leading-5 text-slate-500">
            <strong>Not reported by at least one product:</strong> {recommendation.missingMetrics.join(', ')}. No missing value is treated as zero.
          </p>
        )}

        <NutritionComparisonTable metrics={recommendation.metrics} basis={recommendation.nutritionBasis} />

        <details className="mt-4 rounded-xl border border-slate-200 bg-slate-50">
          <summary className="cursor-pointer px-3.5 py-3 text-sm font-bold text-slate-800">
            Ingredients, additives &amp; allergens
          </summary>
          <div className="grid gap-4 border-t border-slate-200 p-3.5 text-xs leading-5 sm:grid-cols-2">
            <div className="space-y-3">
              <LabelList title="Current product ingredients" value={originalIngredients} />
              <LabelList title="Current product reported allergens" value={originalAllergens.length ? originalAllergens.join(', ') : null} />
            </div>
            <div className="space-y-3">
              <LabelList title="Alternative ingredients" value={alternativeIngredients} />
              <LabelList title="Alternative reported allergens" value={alternativeAllergens.length ? alternativeAllergens.join(', ') : null} />
            </div>
            <p className="text-slate-500 sm:col-span-2">
              Ingredient and additive wording is shown as recorded. This data does not provide verified additive functions or amounts unless declared on the label.
            </p>
          </div>
        </details>

        <button
          type="button"
          onClick={() => onSelectAlternative(product)}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:from-emerald-700 hover:to-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          View full IngrelytIQ analysis
          <BarcodeIcon className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}

function NutritionComparisonTable({
  metrics,
  basis,
}: {
  metrics: AlternativeMetricComparison[];
  basis: '100g' | '100ml';
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[460px] text-left text-xs">
        <thead className="bg-slate-100 text-[10px] font-bold uppercase tracking-wide text-slate-600">
          <tr>
            <th className="px-3 py-2.5">Per 100 {basis === '100ml' ? 'ml' : 'g'}</th>
            <th className="px-3 py-2.5">Current</th>
            <th className="px-3 py-2.5">Alternative</th>
            <th className="px-3 py-2.5">Difference</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {metrics.map((metric) => (
            <tr key={metric.key}>
              <th scope="row" className="px-3 py-2.5 font-semibold text-slate-700">{metric.label}</th>
              <td className="px-3 py-2.5 text-slate-700">{formatNutrient(metric.original, metric.unit)}</td>
              <td className="px-3 py-2.5 text-slate-700">{formatNutrient(metric.alternative, metric.unit)}</td>
              <td className={`px-3 py-2.5 font-semibold ${
                metric.direction === 'lower'
                  ? 'text-emerald-700'
                  : metric.direction === 'higher'
                    ? 'text-amber-700'
                    : 'text-slate-500'
              }`}
              >
                {formatDifference(metric)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LabelList({ title, value }: { title: string; value: string | null }) {
  return (
    <div>
      <h4 className="font-bold text-slate-700">{title}</h4>
      <p className="mt-1 break-words text-slate-600">{value || 'Not reported'}</p>
    </div>
  );
}

function formatNutrient(value: number | null, unit: AlternativeMetricComparison['unit']): string {
  if (value === null) return 'Not reported';
  return `${new Intl.NumberFormat('en-IN', { maximumFractionDigits: unit === 'mg' ? 0 : 1 }).format(value)} ${unit}`;
}

function formatDifference(metric: AlternativeMetricComparison): string {
  if (metric.difference === null) return 'Not comparable';
  if (metric.direction === 'same') return 'No difference';
  const direction = metric.direction === 'lower' ? 'Lower by' : 'Higher by';
  return `${direction} ${formatNutrient(metric.difference, metric.unit)}`;
}
