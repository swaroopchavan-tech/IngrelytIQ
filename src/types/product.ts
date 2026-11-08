export type DietaryType = 'veg' | 'non-veg' | 'vegan';

export interface IngredientItem {
  name: string;
  percentage?: number;
  category: 'base' | 'sugar' | 'fat' | 'additive' | 'allergen' | 'spice';
  flag?: 'positive' | 'neutral' | 'caution' | 'alert';
  note?: string;
}

export interface NutritionPer100g {
  energyKcal: number;
  proteinG: number;
  carbohydratesG: number;
  totalSugarsG: number;
  addedSugarsG: number;
  dietaryFiberG: number;
  totalFatG: number;
  saturatedFatG: number;
  transFatG: number;
  sodiumMg: number;
}

export interface TransparencyInsights {
  palmOilDetected: boolean;
  palmOilDetail?: string;
  addedSugarLevel: 'low' | 'moderate' | 'high'; // ICMR-NIN guidelines
  sodiumLevel: 'low' | 'moderate' | 'high';     // High if >500mg/100g for solid food per FSSAI draft
  transFatFree: boolean;                       // FSSAI <0.2g per 100g qualifies as trans-fat free
  novaGroup: 1 | 2 | 3 | 4;                     // Ultra-processed index
  novaLabel: string;
  frontOfPackRealityCheck: string;              // Factual clarification on front-of-pack marketing claims
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  barcode: string; // EAN-13 (890xxxxxxx for India)
  packSize: string;
  servingSize: string;
  dietaryType: DietaryType;
  fssaiNumber: string;
  nutrition: NutritionPer100g;
  ingredients: IngredientItem[];
  allergens: string[];                           // Free V1: Declared allergens (Wheat, Soy, Peanut, Milk, etc.)
  declaredAllergenNote?: string;                 // Official manufacturer statement
  insights: TransparencyInsights;
  certifications: string[];
}

// ==========================================
// FREEMIUM ARCHITECTURE (V1 Free vs Future Premium)
// ==========================================
export type SubscriptionTier = 'free' | 'premium';

export const FREE_COMPARISON_LIMIT = 2;

export interface PlanFeature {
  title: string;
  description: string;
  includedInFree: boolean;
  isRoadmapOnly?: boolean;
}
