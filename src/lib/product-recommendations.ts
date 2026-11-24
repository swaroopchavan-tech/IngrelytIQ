import type { OffProduct } from './open-food-facts';
import { toProductAnalysisViewModel } from './product-analysis';

type NutritionValues = ReturnType<typeof toProductAnalysisViewModel>['nutrition'];
type NutritionKey = keyof NutritionValues;

export interface AlternativeMetricComparison {
  key: NutritionKey;
  label: string;
  unit: 'g' | 'mg' | 'kcal';
  original: number | null;
  alternative: number | null;
  difference: number | null;
  direction: 'lower' | 'higher' | 'same' | 'missing';
}

export interface AlternativeRecommendation {
  product: OffProduct;
  nutritionBasis: '100g' | '100ml';
  metrics: AlternativeMetricComparison[];
  lowerPriorityMetrics: string[];
  higherMetrics: string[];
  missingMetrics: string[];
  comparableMetricCount: number;
}

const genericCategoryTags = new Set([
  'beverages',
  'drinks',
  'food',
  'foods',
  'groceries',
  'packaged-foods',
  'products',
  'snacks',
  'sweet-snacks',
]);

const metricDefinitions: Array<Pick<AlternativeMetricComparison, 'key' | 'label' | 'unit'>> = [
  { key: 'energyKcal', label: 'Energy', unit: 'kcal' },
  { key: 'totalSugarsG', label: 'Total sugars', unit: 'g' },
  { key: 'addedSugarsG', label: 'Added sugars (reported separately)', unit: 'g' },
  { key: 'saturatedFatG', label: 'Saturated fat', unit: 'g' },
  { key: 'transFatG', label: 'Trans fat', unit: 'g' },
  { key: 'totalFatG', label: 'Total fat', unit: 'g' },
  { key: 'sodiumMg', label: 'Sodium', unit: 'mg' },
  { key: 'saltG', label: 'Salt', unit: 'g' },
  { key: 'carbohydratesG', label: 'Carbohydrates', unit: 'g' },
  { key: 'proteinG', label: 'Protein', unit: 'g' },
  { key: 'dietaryFiberG', label: 'Fibre', unit: 'g' },
  { key: 'caffeineMg', label: 'Caffeine', unit: 'mg' },
];

export function getRecommendationCategoryTag(product: OffProduct): string | null {
  if (product.categoriesTags?.length) {
    const categoryTags = product.categoriesTags
      .map(normalizeCategory)
      .filter((tag) => tag && !genericCategoryTags.has(tag));

    for (let index = categoryTags.length - 1; index >= 0; index -= 1) {
      if (categoryTags[index] !== 'des' && categoryTags[index] !== 'other') {
        return categoryTags[index];
      }
    }

    return categoryTags[0] ?? null;
  }

  const rawCategory = product.category.split(',')[0]?.split('&')[0]?.trim() ?? '';
  const categoryTag = normalizeCategory(rawCategory);
  return categoryTag && !genericCategoryTags.has(categoryTag) ? categoryTag : null;
}

export function buildAlternativeRecommendations(
  originalProduct: OffProduct,
  candidates: OffProduct[],
  categoryTag: string | null = getRecommendationCategoryTag(originalProduct),
  limit = 3,
): AlternativeRecommendation[] {
  if (!categoryTag || limit <= 0) return [];

  const original = toProductAnalysisViewModel(originalProduct);
  const originalBarcode = original.barcode;
  const seenBarcodes = new Set<string>();
  const recommendations: AlternativeRecommendation[] = [];

  for (const candidate of candidates) {
    if (
      !candidate.barcode ||
      !/^\d{8,14}$/.test(candidate.barcode) ||
      candidate.barcode === originalBarcode ||
      seenBarcodes.has(candidate.barcode) ||
      !candidate.imageUrl ||
      candidate.name === 'Unknown Product' ||
      !candidate.categoriesTags?.some((tag) => normalizeCategory(tag) === categoryTag)
    ) {
      continue;
    }

    const alternative = toProductAnalysisViewModel(candidate);
    if (original.nutritionBasis !== alternative.nutritionBasis) continue;

    const metrics = metricDefinitions.map((definition) => {
      const originalValue = getComparableValue(original.nutrition[definition.key]);
      const alternativeValue = getComparableValue(alternative.nutrition[definition.key]);
      const direction = getDirection(originalValue, alternativeValue);

      return {
        ...definition,
        original: originalValue,
        alternative: alternativeValue,
        difference: originalValue === null || alternativeValue === null
          ? null
          : Math.abs(originalValue - alternativeValue),
        direction,
      };
    });

    const sugarMetrics = metrics.filter((metric): metric is AlternativeMetricComparison =>
      (metric.key === 'totalSugarsG' || metric.key === 'addedSugarsG') && isComparable(metric),
    );
    const saturatedFat = metrics.find((metric) => metric.key === 'saturatedFatG') ?? null;
    const transFat = metrics.find((metric) => metric.key === 'transFatG') ?? null;
    const sodium = metrics.find((metric) => metric.key === 'sodiumMg') ?? null;
    const salt = metrics.find((metric) => metric.key === 'saltG') ?? null;
    const saltMetric = isComparable(sodium) ? sodium : salt;
    const priorityGroups = [
      sugarMetrics,
      isComparable(saturatedFat) ? [saturatedFat] : [],
      isComparable(saltMetric) ? [saltMetric] : [],
      isComparable(transFat) ? [transFat] : [],
    ].filter((group) => group.length > 0);
    const priorityMetrics = priorityGroups.flat();

    const lowerPriorityMetrics = priorityMetrics
      .filter((metric) => metric.direction === 'lower')
      .map((metric) => metric.label);
    const hasPriorityIncrease = priorityMetrics.some((metric) => metric.direction === 'higher');

    if (priorityGroups.length < 2 || lowerPriorityMetrics.length === 0 || hasPriorityIncrease) {
      continue;
    }

    seenBarcodes.add(candidate.barcode);
    recommendations.push({
      product: candidate,
      nutritionBasis: original.nutritionBasis,
      metrics,
      lowerPriorityMetrics,
      higherMetrics: metrics
        .filter((metric) => metric.direction === 'higher')
        .map((metric) => metric.label),
      missingMetrics: metrics
        .filter((metric) => metric.direction === 'missing')
        .map((metric) => metric.label),
      comparableMetricCount: metrics.filter(isComparable).length,
    });
  }

  return recommendations
    .sort((a, b) =>
      b.lowerPriorityMetrics.length - a.lowerPriorityMetrics.length ||
      b.comparableMetricCount - a.comparableMetricCount ||
      a.product.name.localeCompare(b.product.name),
    )
    .slice(0, limit);
}

export function getIngredientListing(product: OffProduct): string | null {
  return product.ingredients.trim() || null;
}

export function getReportedAllergens(product: OffProduct): string[] {
  return product.allergens.filter(Boolean);
}

function normalizeCategory(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/^en:/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function getComparableValue(value: number | null): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function getDirection(
  original: number | null,
  alternative: number | null,
): AlternativeMetricComparison['direction'] {
  if (original === null || alternative === null) return 'missing';
  if (original === alternative) return 'same';
  return alternative < original ? 'lower' : 'higher';
}

function isComparable(
  metric: AlternativeMetricComparison | null | undefined,
): metric is AlternativeMetricComparison {
  return Boolean(metric && metric.direction !== 'missing');
}
