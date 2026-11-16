import { Product } from '@/types/product';
import { OffProduct } from '@/lib/open-food-facts';

export interface ResultNutrition {
  energyKcal: number | null;
  protein: number | null;
  carbohydrates: number | null;
  totalSugars: number | null;
  addedSugars: number | null;
  fiber: number | null;
  totalFat: number | null;
  saturatedFat: number | null;
  transFat: number | null;
  sodiumMg: number | null;
}

export interface ResultIngredient {
  name: string;
  percentage?: number;
  note?: string;
  flag?: 'positive' | 'neutral' | 'caution' | 'alert';
}

export interface ProductResultView {
  name: string;
  brand: string | null;
  category: string | null;
  barcode: string;
  imageUrl: string | null;
  netQuantity: string | null;
  servingSize: string | null;
  servingFactor: number | null;
  dietary: 'veg' | 'vegan' | 'non-veg' | 'unknown';
  fssaiNumber: string | null;
  nova: { group: 1 | 2 | 3 | 4 | null; label: string | null };
  palmOil: { detected: boolean | null; detail: string | null };
  sugarLevel: 'low' | 'moderate' | 'high' | null;
  sodiumLevel: 'low' | 'moderate' | 'high' | null;
  frontOfPackNote: string | null;
  allergens: string[];
  allergenNote: string | null;
  labels: string[];
  nutrition: ResultNutrition;
  ingredients: ResultIngredient[];
  ingredientsStatus: 'present' | 'not_reported' | 'confirmed_absent';
  sourceUrl: string | null;
}

export function productToResultView(p: Product): ProductResultView {
  return {
    name: p.name,
    brand: p.brand,
    category: p.category,
    barcode: p.barcode,
    imageUrl: null,
    netQuantity: p.packSize,
    servingSize: p.servingSize,
    servingFactor: 0.25,
    dietary: p.dietaryType,
    fssaiNumber: p.fssaiNumber,
    nova: { group: p.insights.novaGroup, label: p.insights.novaLabel },
    palmOil: { detected: p.insights.palmOilDetected, detail: p.insights.palmOilDetail ?? null },
    sugarLevel: p.insights.addedSugarLevel,
    sodiumLevel: p.insights.sodiumLevel,
    frontOfPackNote: p.insights.frontOfPackRealityCheck,
    allergens: p.allergens,
    allergenNote: p.declaredAllergenNote ?? null,
    labels: p.certifications,
    nutrition: {
      energyKcal: p.nutrition.energyKcal,
      protein: p.nutrition.proteinG,
      carbohydrates: p.nutrition.carbohydratesG,
      totalSugars: p.nutrition.totalSugarsG,
      addedSugars: p.nutrition.addedSugarsG,
      fiber: p.nutrition.dietaryFiberG,
      totalFat: p.nutrition.totalFatG,
      saturatedFat: p.nutrition.saturatedFatG,
      transFat: p.nutrition.transFatG,
      sodiumMg: p.nutrition.sodiumMg,
    },
    ingredients: p.ingredients,
    ingredientsStatus: p.ingredients.length > 0 ? 'present' : 'not_reported',
    sourceUrl: null,
  };
}

function dietaryFromLabels(labels: string[]): ProductResultView['dietary'] {
  const l = labels.map((x) => x.toLowerCase());
  if (l.some((x) => x.includes('non-vegetarian') || x.includes('non vegetarian'))) return 'non-veg';
  if (l.some((x) => x.includes('vegan'))) return 'vegan';
  if (l.some((x) => x.includes('vegetarian'))) return 'veg';
  return 'unknown';
}

function splitIngredients(text: string): ResultIngredient[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of text) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((s) => s.trim()).filter((s) => s.length > 0).map((name) => ({ name }));
}

export function offProductToResultView(p: OffProduct): ProductResultView {
  const n = p.nutritionPer100g;
  const hasIngredients = p.ingredients.trim().length > 0;
  const palmDetected = hasIngredients ? /palm/i.test(p.ingredients) : null;
  const known = (v: string, unknown: string) => (v === unknown ? null : v);

  return {
    name: p.name,
    brand: known(p.brand, 'Unknown Brand'),
    category: known(p.category, 'Uncategorized'),
    barcode: p.barcode,
    imageUrl: p.imageUrl,
    netQuantity: known(p.quantity, 'Not specified'),
    servingSize: known(p.servingSize, 'Not specified'),
    servingFactor: null,
    dietary: dietaryFromLabels(p.labels),
    fssaiNumber: null,
    nova: {
      group: p.novaGroup === 1 || p.novaGroup === 2 || p.novaGroup === 3 || p.novaGroup === 4 ? p.novaGroup : null,
      label: null,
    },
    palmOil: {
      detected: palmDetected,
      detail:
        palmDetected === null
          ? null
          : palmDetected
          ? 'Palm oil is named in the ingredient list.'
          : 'Palm oil is not named in the ingredient list.',
    },
    sugarLevel: null,
    sodiumLevel: null,
    frontOfPackNote: null,
    allergens: p.allergens,
    allergenNote: null,
    labels: p.labels,
    nutrition: {
      energyKcal: n.energyKcal,
      protein: n.protein,
      carbohydrates: n.carbohydrates,
      totalSugars: n.sugars,
      addedSugars: null,
      fiber: n.fiber,
      totalFat: n.fat,
      saturatedFat: n.saturatedFat,
      transFat: n.transFat,
      sodiumMg: n.sodium === null ? null : Math.round(n.sodium * 1000),
    },
    ingredients: hasIngredients ? splitIngredients(p.ingredients) : [],
    ingredientsStatus: hasIngredients ? 'present' : 'not_reported',
    sourceUrl: p.sourceUrl,
  };
}
