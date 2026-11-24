'use client';

import React from 'react';
import type { OffProduct } from '@/lib/open-food-facts';
import { toProductAnalysisViewModel } from '@/lib/product-analysis';
import {
  buildNutritionHealthFindings,
  buildWhoShouldPayAttention,
  findIngredientIntelligence,
  getHealthReferences,
  splitIngredientText,
  type HealthReference,
  type IngredientFinding,
  type NutritionHealthFinding,
} from '@/lib/ingredient-intelligence';

interface ProductHealthIntelligenceProps {
  product: OffProduct;
}

export default function ProductHealthIntelligence({ product }: ProductHealthIntelligenceProps) {
  const analysis = toProductAnalysisViewModel(product);
  const ingredientParts = analysis.ingredientText ? splitIngredientText(analysis.ingredientText) : [];
  const ingredientFindings = ingredientParts.flatMap((part) => findIngredientIntelligence(part));
  const nutritionFindings = buildNutritionHealthFindings(analysis);
  const groups = buildWhoShouldPayAttention(analysis, ingredientFindings);
  const nutritionNotes = getNutritionNotes(analysis);
  const unreportedNutrients = getUnreportedNutritionLabels(analysis);
  const referenceIds = [
    ...nutritionFindings.flatMap((finding) => finding.referenceIds),
    ...ingredientFindings.flatMap(({ rule }) => rule.referenceIds),
    ...nutritionNotes.flatMap((note) => note.referenceIds),
  ];
  const additives = ingredientFindings.filter(({ rule }) => rule.id.startsWith('ins-'));

  return (
    <section
      id={`health-intelligence-${product.barcode}`}
      className="mt-8 space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 md:mt-10"
      aria-labelledby={`health-intelligence-title-${product.barcode}`}
    >
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-teal-800">Evidence and label context</p>
        <h2
          id={`health-intelligence-title-${product.barcode}`}
          className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
        >
          Product health intelligence
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          This explains reported values against public-health guidance. Evidence describes population-level research, not a prediction about this product or an individual; no product here is said to cause disease. Attention labels are review priorities, and “Not reviewed” means evidence is unavailable—not that an ingredient is harmful or safe. Open Food Facts entries are community-submitted and are not independently verified by IngrelytIQ.
        </p>
      </header>

      <section aria-labelledby={`nutrition-context-title-${product.barcode}`}>
        <h3 id={`nutrition-context-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Nutrition: what the reported values mean
        </h3>
        {nutritionNotes.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {nutritionNotes.map((note) => (
              <article key={note.label} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-bold text-slate-800">{note.label}</h4>
                  <span className="font-mono text-sm font-bold text-slate-900">{note.value}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">{note.explanation}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No nutrition values are reported. Missing data is not interpreted as zero.
          </p>
        )}
        {nutritionNotes.length > 0 && unreportedNutrients.length > 0 && (
          <p className="mt-3 text-xs leading-5 text-slate-500">
            <strong>Not reported:</strong> {unreportedNutrients.join(', ')}. These values are not inferred.
          </p>
        )}
      </section>

      <section aria-labelledby={`ingredient-review-title-${product.barcode}`}>
        <h3 id={`ingredient-review-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Ingredients and attention-worthy items
        </h3>
        <p className="mb-3 text-xs leading-5 text-slate-500">
          Unmatched ingredient names remain unassessed; a missing rule match is not a safety finding. Ingredient order does not reveal quantity or exposure.
        </p>
        {ingredientParts.length > 0 ? (
          <ul className="space-y-2">
            {ingredientParts.map((ingredient, index) => {
                const findings = findIngredientIntelligence(ingredient);
              return (
                <li
                  key={`${ingredient}-${index}`}
                  className={`rounded-xl border p-3 ${
                    findings.length > 0
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-slate-800">{ingredient}</span>
                    {findings.map(({ rule }) => (
                      <span
                        key={rule.id}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          rule.attention === 'High attention'
                            ? 'bg-rose-100 text-rose-800'
                            : rule.attention === 'Not reviewed'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {rule.attention === 'Not reviewed' ? 'Function identified · review unavailable' : rule.attention}
                      </span>
                    ))}
                  </div>
                  {findings.map((finding) => (
                    <IngredientDetail key={finding.rule.id} finding={finding} />
                  ))}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Ingredients are not reported. An empty ingredient list does not mean the product has no ingredients.
          </p>
        )}
      </section>

      <section aria-labelledby={`concerns-title-${product.barcode}`}>
        <h3 id={`concerns-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Possible health concerns
        </h3>
        {nutritionFindings.length > 0 ? (
          <div className="space-y-3">
            {nutritionFindings.map((finding) => <NutritionConcern key={finding.id} finding={finding} />)}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No product-specific concern can be assessed from the reported nutrition values. Missing values are not zero and do not establish that a product is risk-free.
          </p>
        )}
      </section>

      <section aria-labelledby={`groups-title-${product.barcode}`}>
        <h3 id={`groups-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Who may need to pay attention?
        </h3>
        {groups.length > 0 ? (
          <ul className="space-y-2">
            {groups.map((group) => (
              <li key={group} className="rounded-xl border border-slate-200 px-4 py-3 text-sm leading-5 text-slate-700">
                {group}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No specific group is identified from the data reported for this product. This is not a personal assessment.
          </p>
        )}
        {product.allergens.length === 0 && (
          <p className="mt-2 text-xs text-slate-500">
            Open Food Facts does not report allergens for this item. This does not confirm the product is allergen-free; check its package.
          </p>
        )}
      </section>

      <section aria-labelledby={`additives-title-${product.barcode}`}>
        <h3 id={`additives-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Preservatives and additives
        </h3>
        {additives.length > 0 ? (
          <div className="space-y-2">
            {additives.map((finding) => (
              <IngredientDetail key={finding.rule.id} finding={finding} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No additive-specific explanation matched the reported ingredient list. This does not prove that the product contains no additives.
          </p>
        )}
      </section>

      <section aria-labelledby={`sources-title-${product.barcode}`}>
        <h3 id={`sources-title-${product.barcode}`} className="mb-3 text-lg font-bold text-slate-900">
          Scientific and regulatory sources
        </h3>
        <ReferenceList referenceIds={referenceIds} />
      </section>

      <p className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
        Product values, ingredient text, allergens, and update times are reported by Open Food Facts. They may be incomplete or incorrect. IngrelytIQ does not infer a person’s exposure from ingredient order, accept advertiser influence, or provide medical advice.
      </p>
    </section>
  );
}

function IngredientDetail({ finding }: { finding: IngredientFinding }) {
  const { rule } = finding;
  const references = getHealthReferences(rule.referenceIds);

  return (
    <details className="mt-3 rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer px-3.5 py-3 text-sm font-semibold text-slate-800">
        {rule.name}: details and evidence
      </summary>
      <div className="space-y-3 border-t border-slate-200 p-3.5 text-xs leading-5 text-slate-700">
        <p><strong>Reported ingredient:</strong> {finding.matchedText}</p>
        <p><strong>Function:</strong> {rule.function}</p>
        <p><strong>Why it may be used:</strong> {rule.whyUsed}</p>
        <p><strong>Health evidence:</strong> {rule.healthContext}</p>
        <p><strong>Evidence strength:</strong> {rule.evidenceStrength}</p>
        <p><strong>Quantity and exposure:</strong> {rule.exposureContext}</p>
        <p><strong>Regulatory context:</strong> {rule.regulatoryContext}</p>
        {rule.relevantGroups.length > 0 && (
          <p><strong>Who may need to pay attention:</strong> {rule.relevantGroups.join(' ')}</p>
        )}
        {references.length > 0 && <ReferenceList referenceIds={rule.referenceIds} compact />}
      </div>
    </details>
  );
}

function NutritionConcern({ finding }: { finding: NutritionHealthFinding }) {
  return (
    <details className="rounded-2xl border border-amber-200 bg-amber-50/50">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm font-bold text-slate-900">
        <span>{finding.title}</span>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
          {finding.attention} · {finding.value}
        </span>
      </summary>
      <div className="space-y-3 border-t border-amber-200 px-4 py-3 text-xs leading-5 text-slate-700">
        <p>{finding.summary}</p>
        <p><strong>Exposure context:</strong> {finding.exposureContext}</p>
        <p><strong>Evidence strength:</strong> {finding.evidenceStrength}</p>
        <p><strong>Who may need to pay attention:</strong> {finding.relevantGroups.join(' ')}</p>
        <ReferenceList referenceIds={finding.referenceIds} compact />
      </div>
    </details>
  );
}

function ReferenceList({ referenceIds, compact = false }: { referenceIds: string[]; compact?: boolean }) {
  const references = getHealthReferences(referenceIds);

  if (references.length === 0) {
    return (
      <p className="text-xs leading-5 text-slate-500">
        No reviewed scientific reference is available for this item yet. IngrelytIQ does not generate an evidence claim without one.
      </p>
    );
  }

  return (
    <ul className={`grid gap-2 ${compact ? 'sm:grid-cols-1' : 'sm:grid-cols-2'}`}>
      {references.map((reference: HealthReference) => (
        <li key={reference.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
          <a
            href={reference.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-teal-800 underline decoration-teal-300 underline-offset-2 hover:text-teal-950"
          >
            {reference.name}
          </a>
          <p className="mt-1 text-[11px] text-slate-500">
            {reference.publisher}{reference.publishedAt ? ` · Published ${formatDate(reference.publishedAt)}` : ''}
          </p>
        </li>
      ))}
    </ul>
  );
}

function getNutritionNotes(analysis: ReturnType<typeof toProductAnalysisViewModel>) {
  const basis = analysis.nutritionBasis === '100ml' ? '100 ml' : '100 g';
  const notes: Array<{ label: string; value: string; explanation: string; referenceIds: string[] }> = [];
  const add = (
    label: string,
    value: number | null,
    unit: string,
    explanation: string,
    referenceIds: string[] = ['who-healthy-diet'],
  ) => {
    if (value !== null) {
      notes.push({ label, value: `${formatValue(value)} ${unit} / ${basis}`, explanation, referenceIds });
    }
  };

  add('Energy', analysis.nutrition.energyKcal, 'kcal', 'Energy contributes to total intake; the portion eaten and the rest of the diet matter.');
  add('Total sugars', analysis.nutrition.totalSugarsG, 'g', 'Total sugars can include naturally occurring sugars. It is not automatically the same as free sugars.', ['who-sugars', 'who-caries']);
  add('Added sugars', analysis.nutrition.addedSugarsG, 'g', 'Shown only when the Open Food Facts record reports added sugars separately.', ['who-sugars', 'who-caries']);
  add('Carbohydrates', analysis.nutrition.carbohydratesG, 'g', 'Carbohydrates include sugars and other carbohydrate; this value alone does not describe the overall food quality.');
  add('Total fat', analysis.nutrition.totalFatG, 'g', 'Fat is an energy-yielding nutrient. The amounts and types of fats provide different dietary context.');
  add('Saturated fat', analysis.nutrition.saturatedFatG, 'g', 'WHO recommends keeping saturated fat below 10% of total daily energy and replacing it with unsaturated fats where possible.', ['who-fat-guideline']);
  add('Trans fat', analysis.nutrition.transFatG, 'g', 'WHO recommends limiting trans fat; the reported value does not identify its source or a person’s total exposure.', ['who-trans-fat', 'who-fat-guideline']);
  const sodiumIsMeaningful = analysis.nutrition.sodiumMg !== null &&
    (analysis.nutrition.sodiumMg > 0 || analysis.nutrition.saltG === null || analysis.nutrition.saltG <= 0);
  if (sodiumIsMeaningful) {
    add('Sodium', analysis.nutrition.sodiumMg, 'mg', 'Sodium is essential, but high total intake can raise blood pressure. WHO recommends adults consume less than 2,000 mg per day.', ['who-sodium']);
  } else {
    add('Salt', analysis.nutrition.saltG, 'g', 'WHO recommends adults consume less than 5 g salt per day. A per-100 value is not a serving amount.', ['who-sodium']);
  }
  add('Protein', analysis.nutrition.proteinG, 'g', 'Protein provides building blocks for body tissues; a per-100 value is not a personal daily requirement.');
  add('Fibre', analysis.nutrition.dietaryFiberG, 'g', 'WHO advises adults to aim for at least 25 g/day of naturally occurring dietary fibre across the diet.', ['who-healthy-diet']);
  add('Caffeine', analysis.nutrition.caffeineMg, 'mg', 'Caffeine is a stimulant; effects depend on total intake, timing, and individual sensitivity.', ['efsa-caffeine']);

  return notes;
}

function getUnreportedNutritionLabels(analysis: ReturnType<typeof toProductAnalysisViewModel>): string[] {
  const fields: Array<[string, number | null]> = [
    ['Energy', analysis.nutrition.energyKcal],
    ['Protein', analysis.nutrition.proteinG],
    ['Carbohydrates', analysis.nutrition.carbohydratesG],
    ['Total sugars', analysis.nutrition.totalSugarsG],
    ['Added sugars', analysis.nutrition.addedSugarsG],
    ['Fibre', analysis.nutrition.dietaryFiberG],
    ['Total fat', analysis.nutrition.totalFatG],
    ['Saturated fat', analysis.nutrition.saturatedFatG],
    ['Trans fat', analysis.nutrition.transFatG],
    ['Sodium', analysis.nutrition.sodiumMg],
    ['Salt', analysis.nutrition.saltG],
    ['Caffeine', analysis.nutrition.caffeineMg],
  ];

  return fields.filter(([, value]) => value === null).map(([label]) => label);
}

function formatValue(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
}
