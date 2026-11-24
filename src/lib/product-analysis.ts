import type { DietaryType, IngredientItem, Product } from '../types/product';
import type { OffProduct } from './open-food-facts';

export interface ProductAnalysisViewModel {
  source: 'demo' | 'open-food-facts';
  name: string;
  brand: string | null;
  category: string | null;
  barcode: string | null;
  imageUrl: string | null;
  lastModifiedAt: string | null;
  nutritionBasis: '100g' | '100ml';
  packSize: string | null;
  servingSize: string | null;
  nutritionPerServing: {
    energyKcal: number | null;
    proteinG: number | null;
    carbohydratesG: number | null;
    totalSugarsG: number | null;
    addedSugarsG: number | null;
    dietaryFiberG: number | null;
    totalFatG: number | null;
    saturatedFatG: number | null;
    transFatG: number | null;
    sodiumMg: number | null;
    saltG: number | null;
    caffeineMg: number | null;
  } | null;
  dietaryType: DietaryType | null;
  fssaiNumber: string | null;
  nutrition: {
    energyKcal: number | null;
    proteinG: number | null;
    carbohydratesG: number | null;
    totalSugarsG: number | null;
    addedSugarsG: number | null;
    dietaryFiberG: number | null;
    totalFatG: number | null;
    saturatedFatG: number | null;
    transFatG: number | null;
    sodiumMg: number | null;
    saltG: number | null;
    caffeineMg: number | null;
  };
  ingredients: IngredientItem[] | null;
  ingredientText: string | null;
  allergens: string[];
  declaredAllergenNote: string | null;
  palmOilStatus: 'present' | 'not-detected' | 'not-verified';
  palmOilDetail: string | null;
  addedSugarLevel: 'low' | 'moderate' | 'high' | null;
  sodiumLevel: 'low' | 'moderate' | 'high' | null;
  transFatFree: boolean | null;
  novaGroup: number | null;
  novaLabel: string | null;
  frontOfPackRealityCheck: string | null;
  labels: string[];
  certifications: string[];
  nutritionGrade: string | null;
  sourceUrl: string | null;
}

export function toProductAnalysisViewModel(product: Product | OffProduct): ProductAnalysisViewModel {
  if ('nutritionPer100g' in product) {
    const labels = product.labels;
    const labelKeys = labels.map(normalizeLabel);
    const ingredientText = product.ingredients || null;
    const palmOilStatus = getPalmOilStatus(ingredientText, labelKeys);

    return {
      source: 'open-food-facts',
      name: product.name,
      brand: product.brand === 'Unknown Brand' ? null : product.brand,
      category: product.category === 'Uncategorized' ? null : product.category,
      barcode: product.barcode || null,
      imageUrl: product.imageUrl,
      lastModifiedAt: product.lastModifiedAt ?? null,
      nutritionBasis: product.nutritionBasis ?? '100g',
      packSize: product.quantity === 'Not specified' ? null : product.quantity,
      servingSize: product.servingSize === 'Not specified' ? null : product.servingSize,
      nutritionPerServing: product.nutritionPerServing
        ? {
            energyKcal: product.nutritionPerServing.energyKcal,
            proteinG: product.nutritionPerServing.protein,
            carbohydratesG: product.nutritionPerServing.carbohydrates,
            totalSugarsG: product.nutritionPerServing.sugars,
            addedSugarsG: product.nutritionPerServing.addedSugars ?? null,
            dietaryFiberG: product.nutritionPerServing.fiber,
            totalFatG: product.nutritionPerServing.fat,
            saturatedFatG: product.nutritionPerServing.saturatedFat,
            transFatG: product.nutritionPerServing.transFat ?? null,
            sodiumMg: product.nutritionPerServing.sodium === null
              ? null
              : Math.round(product.nutritionPerServing.sodium * 1000),
            saltG: product.nutritionPerServing.salt,
            caffeineMg: product.nutritionPerServing.caffeineMg ?? null,
          }
        : null,
      dietaryType: getDietaryType(labelKeys),
      fssaiNumber: null,
      nutrition: {
        energyKcal: product.nutritionPer100g.energyKcal,
        proteinG: product.nutritionPer100g.protein,
        carbohydratesG: product.nutritionPer100g.carbohydrates,
        totalSugarsG: product.nutritionPer100g.sugars,
        addedSugarsG: product.nutritionPer100g.addedSugars ?? null,
        dietaryFiberG: product.nutritionPer100g.fiber,
        totalFatG: product.nutritionPer100g.fat,
        saturatedFatG: product.nutritionPer100g.saturatedFat,
        transFatG: product.nutritionPer100g.transFat ?? null,
        sodiumMg: product.nutritionPer100g.sodium === null ? null : Math.round(product.nutritionPer100g.sodium * 1000),
        saltG: product.nutritionPer100g.salt,
        caffeineMg: product.nutritionPer100g.caffeineMg ?? null,
      },
      ingredients: null,
      ingredientText,
      allergens: product.allergens,
      declaredAllergenNote: null,
      palmOilStatus,
      palmOilDetail: palmOilStatus === 'present'
        ? 'Palm oil is named in the ingredient text provided by Open Food Facts.'
        : palmOilStatus === 'not-detected'
          ? 'An Open Food Facts label indicates palm-oil-free.'
          : null,
      addedSugarLevel: null,
      sodiumLevel: null,
      transFatFree: null,
      novaGroup: product.novaGroup,
      novaLabel: null,
      frontOfPackRealityCheck: null,
      labels,
      certifications: [],
      nutritionGrade: product.nutritionGrade,
      sourceUrl: product.sourceUrl,
    };
  }

  return {
    source: 'demo',
    name: product.name,
    brand: product.brand,
    category: product.category,
    barcode: product.barcode,
    imageUrl: null,
    lastModifiedAt: null,
    nutritionBasis: '100g',
    packSize: product.packSize,
    servingSize: product.servingSize,
    nutritionPerServing: null,
    dietaryType: product.dietaryType,
    fssaiNumber: product.fssaiNumber,
    nutrition: {
      energyKcal: product.nutrition.energyKcal,
      proteinG: product.nutrition.proteinG,
      carbohydratesG: product.nutrition.carbohydratesG,
      totalSugarsG: product.nutrition.totalSugarsG,
      addedSugarsG: product.nutrition.addedSugarsG,
      dietaryFiberG: product.nutrition.dietaryFiberG,
      totalFatG: product.nutrition.totalFatG,
      saturatedFatG: product.nutrition.saturatedFatG,
      transFatG: product.nutrition.transFatG,
      sodiumMg: product.nutrition.sodiumMg,
      saltG: null,
      caffeineMg: null,
    },
    ingredients: product.ingredients,
    ingredientText: null,
    allergens: product.allergens,
    declaredAllergenNote: product.declaredAllergenNote || null,
    palmOilStatus: product.insights.palmOilDetected ? 'present' : 'not-detected',
    palmOilDetail: product.insights.palmOilDetail || null,
    addedSugarLevel: product.insights.addedSugarLevel,
    sodiumLevel: product.insights.sodiumLevel,
    transFatFree: product.insights.transFatFree,
    novaGroup: product.insights.novaGroup,
    novaLabel: product.insights.novaLabel,
    frontOfPackRealityCheck: product.insights.frontOfPackRealityCheck,
    labels: [],
    certifications: product.certifications,
    nutritionGrade: null,
    sourceUrl: null,
  };
}

function normalizeLabel(label: string): string {
  return label.toLowerCase().replace(/^en:/, '').replace(/_/g, '-').trim();
}

function getDietaryType(labels: string[]): DietaryType | null {
  if (labels.includes('vegan')) return 'vegan';
  if (labels.includes('vegetarian')) return 'veg';
  if (labels.includes('non-vegetarian') || labels.includes('non-veg')) return 'non-veg';
  return null;
}

function getPalmOilStatus(
  ingredientText: string | null,
  labels: string[],
): ProductAnalysisViewModel['palmOilStatus'] {
  if (ingredientText && /\bpalm(?:\s+kernel)?\s+oil\b/i.test(ingredientText)) return 'present';
  if (labels.includes('palm-oil-free') || labels.includes('no-palm-oil')) return 'not-detected';
  return 'not-verified';
}