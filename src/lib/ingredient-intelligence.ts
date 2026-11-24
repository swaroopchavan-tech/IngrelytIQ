import type { ProductAnalysisViewModel } from './product-analysis';

export interface HealthReference {
  id: string;
  name: string;
  publisher: string;
  url: string;
  publishedAt: string | null;
}

export interface IngredientIntelligenceRule {
  id: string;
  name: string;
  patterns: RegExp[];
  attention: 'High attention' | 'Moderate attention' | 'Low attention' | 'Dietary context' | 'Not reviewed';
  function: string;
  whyUsed: string;
  evidenceStrength: 'Strong' | 'Moderate' | 'Limited' | 'Not reviewed';
  healthContext: string;
  exposureContext: string;
  regulatoryContext: string;
  relevantGroups: string[];
  referenceIds: string[];
}

export interface IngredientFinding {
  rule: IngredientIntelligenceRule;
  matchedText: string;
}

export interface NutritionHealthFinding {
  id: string;
  title: string;
  value: string;
  attention: 'Moderate attention' | 'Dietary context';
  summary: string;
  exposureContext: string;
  relevantGroups: string[];
  evidenceStrength: 'Strong' | 'Moderate';
  referenceIds: string[];
}

export const HEALTH_REFERENCES: HealthReference[] = [
  {
    id: 'who-healthy-diet',
    name: 'Healthy diet',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
    publishedAt: '2026-01-26',
  },
  {
    id: 'who-sugars',
    name: 'Guideline: Sugars intake for adults and children',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/publications/i/item/9789241549028',
    publishedAt: '2015-03-04',
  },
  {
    id: 'who-caries',
    name: 'Sugars and dental caries',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries',
    publishedAt: '2025-08-14',
  },
  {
    id: 'who-sodium',
    name: 'Sodium reduction',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/news-room/fact-sheets/detail/sodium-reduction',
    publishedAt: '2026-05-11',
  },
  {
    id: 'who-fat-guideline',
    name: 'Saturated fatty acid and trans-fatty acid intake for adults and children',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/publications/i/item/9789240073630',
    publishedAt: '2023-07-17',
  },
  {
    id: 'who-trans-fat',
    name: 'Trans fat',
    publisher: 'World Health Organization',
    url: 'https://www.who.int/news-room/fact-sheets/detail/trans-fat',
    publishedAt: '2024-01-24',
  },
  {
    id: 'efsa-caffeine',
    name: 'Caffeine: EFSA estimates safe intakes',
    publisher: 'European Food Safety Authority',
    url: 'https://www.efsa.europa.eu/en/topics/topic/caffeine',
    publishedAt: '2015-05-27',
  },
  {
    id: 'fssai-regulations',
    name: 'Food Safety and Standards Regulations',
    publisher: 'Food Safety and Standards Authority of India',
    url: 'https://www.fssai.gov.in/cms/food-safety-and-standards-regulations.php',
    publishedAt: null,
  },
  {
    id: 'jecfa-database',
    name: 'Food Additives: JECFA database',
    publisher: 'FAO/WHO Joint Expert Committee on Food Additives',
    url: 'https://apps.who.int/food-additives-contaminants-jecfa-database/',
    publishedAt: null,
  },
];

const noAdditiveReview = 'IngrelytIQ has not verified an additive-specific health assessment or exposure limit for this item. This is not a finding that the additive is harmful or risk-free.';
const regulatoryLimitsNote = 'Permitted uses and maximum levels can depend on food category and conditions of use. IngrelytIQ does not infer a permitted level or verify regulatory compliance from this product record.';

export const INGREDIENT_INTELLIGENCE_RULES: IngredientIntelligenceRule[] = [
  {
    id: 'sugars',
    name: 'Sugars and syrups',
    patterns: [
      /\b(?:sugar|sucrose|glucose|dextrose|fructose|invert\s+sugar|glucose\s+syrup|corn\s+syrup|honey)\b/i,
    ],
    attention: 'Moderate attention',
    function: 'Sweetening ingredient, as named in the reported ingredient list.',
    whyUsed: 'Sugars can add sweetness and may contribute to texture or browning. IngrelytIQ does not infer the amount from the ingredient order.',
    evidenceStrength: 'Strong',
    healthContext: 'WHO guidance concerns free-sugar intake across the diet. High free-sugar intake over time is associated with dental caries and unhealthy weight gain; this product value alone does not predict diabetes or any other disease.',
    exposureContext: 'The ingredient list does not quantify the amount. Total sugars and separately reported added sugars per 100 g/ml are shown elsewhere when available. Total sugars are not necessarily all free sugars.',
    regulatoryContext: 'This is dietary guidance, not a product-specific legal limit or safety classification.',
    relevantGroups: ['People monitoring their sugar intake; caregivers considering sugar-sweetened drinks for very young children.'],
    referenceIds: ['who-sugars', 'who-caries', 'who-healthy-diet'],
  },
  {
    id: 'sodium-salt',
    name: 'Salt and sodium ingredients',
    patterns: [/\b(?:salt|sodium\s+chloride)\b/i],
    attention: 'Dietary context',
    function: 'Salt may season or preserve food; the exact purpose is not inferred unless the product record states it.',
    whyUsed: 'Salt can contribute taste and formulation properties. A sodium-containing additive may also serve another declared technical function.',
    evidenceStrength: 'Strong',
    healthContext: 'WHO reports that high total dietary sodium can raise blood pressure and increase cardiovascular disease risk. Presence in the ingredient list alone does not quantify product sodium.',
    exposureContext: 'Check the reported sodium or salt value per 100 g/ml and portion amount. WHO recommends adults consume less than 2,000 mg sodium (about 5 g salt) per day.',
    regulatoryContext: 'This dietary benchmark is not a product-specific permitted maximum.',
    relevantGroups: ['People who have been advised to monitor sodium intake.'],
    referenceIds: ['who-sodium'],
  },
  {
    id: 'palm-oil',
    name: 'Palm oil or palmolein',
    patterns: [/\b(?:palm\s+oil|palmolein|palm\s+kernel\s+oil)\b/i],
    attention: 'Dietary context',
    function: 'Edible fat/oil named in the reported ingredient list.',
    whyUsed: 'The product record does not state the manufacturer’s reason unless one is printed on the label; exact formulation role and amount are not inferred.',
    evidenceStrength: 'Strong',
    healthContext: 'WHO guidance focuses on total saturated-fat intake and recommends replacing saturated fats with unsaturated fats. Palm-oil presence alone is not a health-risk assessment.',
    exposureContext: 'The amount of this oil is not available from the ingredient list. Use reported total and saturated fat values as product-level context when present.',
    regulatoryContext: 'IngrelytIQ does not classify the oil as harmful or assess compliance from its presence.',
    relevantGroups: ['People comparing saturated-fat values across products.'],
    referenceIds: ['who-fat-guideline'],
  },
  {
    id: 'partially-hydrogenated-oil',
    name: 'Partially hydrogenated oil',
    patterns: [/\bpartially\s+hydrogenated\b/i],
    attention: 'High attention',
    function: 'A processed fat ingredient; the product label must be consulted for the specific oil.',
    whyUsed: 'IngrelytIQ does not infer a manufacturer purpose from the ingredient name alone.',
    evidenceStrength: 'Strong',
    healthContext: 'WHO recommends eliminating industrially produced trans fats. A reported partially hydrogenated oil is a reason to check the label and reported trans-fat values, not proof of a quantified exposure.',
    exposureContext: 'The ingredient list does not provide the amount. Reported trans-fat nutrition is shown separately where available and is not independently verified by IngrelytIQ.',
    regulatoryContext: 'IngrelytIQ does not determine compliance or permitted levels from the Open Food Facts record.',
    relevantGroups: ['All consumers comparing reported trans-fat information.'],
    referenceIds: ['who-trans-fat', 'fssai-regulations'],
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    patterns: [/\bcaffeine\b/i],
    attention: 'Moderate attention',
    function: 'A stimulant; EFSA describes caffeine as stimulating the central nervous system.',
    whyUsed: 'The product record lists caffeine. IngrelytIQ does not infer why it was added unless the label says so.',
    evidenceStrength: 'Strong',
    healthContext: 'Effects depend on dose, timing, and individual sensitivity. EFSA notes that 100 mg may affect sleep in some adults when consumed near bedtime.',
    exposureContext: 'Use the reported caffeine per 100 g/ml or per serving only when present. EFSA population-level reference values include up to 400 mg/day for healthy adults and up to 200 mg/day during pregnancy/lactation; these are not personal safety guarantees.',
    regulatoryContext: 'IngrelytIQ does not verify caffeine amount, serving advice, or Indian label compliance independently.',
    relevantGroups: ['People sensitive to caffeine; children and adolescents; pregnant or breastfeeding people; people advised to limit caffeine.'],
    referenceIds: ['efsa-caffeine', 'fssai-regulations'],
  },
];

const additiveFunctionRules: IngredientIntelligenceRule[] = [
  additiveRule('ins-150d', 'Caramel colour (INS 150d)', /\b(?:e|ins)[ -]?150d\b|caramel\s+colou?r/i, 'Colouring agent stated by the ingredient label.'),
  additiveRule('ins-322', 'Lecithins (INS 322)', /\b(?:e|ins)[ -]?322\b|lecithin/i, 'Emulsifier; the ingredient label names this additive class.'),
  additiveRule('ins-330', 'Citric acid (INS 330)', /\b(?:e|ins)[ -]?330\b|citric\s+acid/i, 'Acidity regulator/acidifier when stated in the ingredient list.'),
  additiveRule('ins-338', 'Phosphoric acid (INS 338)', /\b(?:e|ins)[ -]?338\b|phosphoric\s+acid/i, 'Acidifier when stated in the ingredient list.'),
  additiveRule('ins-500ii', 'Sodium hydrogen carbonate (INS 500(ii))', /\b(?:(?:e|ins)[ -]?)?500[\s)]*(?:\(\s*ii\s*\)|ii)\b|sodium\s+bicarbonate/i, 'Raising agent when stated in the ingredient list.'),
  additiveRule('ins-503ii', 'Ammonium hydrogen carbonate (INS 503(ii))', /\b(?:(?:e|ins)[ -]?)?503[\s)]*(?:\(\s*ii\s*\)|ii)\b|ammonium\s+bicarbonate/i, 'Raising agent when stated in the ingredient list.'),
  additiveRule('ins-551', 'Silicon dioxide (INS 551)', /\b(?:e|ins)[ -]?551\b|silicon\s+dioxide/i, 'Anti-caking agent when stated in the ingredient list.'),
  additiveRule('ins-627', 'Disodium guanylate (INS 627)', /\b(?:e|ins)[ -]?627\b|disodium\s+guanylate/i, 'Flavour enhancer when stated in the ingredient list.'),
  additiveRule('ins-631', 'Disodium inosinate (INS 631)', /\b(?:e|ins)[ -]?631\b|disodium\s+inosinate/i, 'Flavour enhancer when stated in the ingredient list.'),
];

export function splitIngredientText(ingredientText: string): string[] {
  const ingredients: string[] = [];
  let start = 0;
  let parentheses = 0;
  let brackets = 0;

  for (let index = 0; index < ingredientText.length; index += 1) {
    const character = ingredientText[index];
    if (character === '(') parentheses += 1;
    else if (character === ')') parentheses = Math.max(0, parentheses - 1);
    else if (character === '[') brackets += 1;
    else if (character === ']') brackets = Math.max(0, brackets - 1);
    else if ((character === ',' || character === ';') && parentheses === 0 && brackets === 0) {
      const ingredient = ingredientText.slice(start, index).trim();
      if (ingredient) ingredients.push(ingredient);
      start = index + 1;
    }
  }

  const lastIngredient = ingredientText.slice(start).trim();
  if (lastIngredient) ingredients.push(lastIngredient);
  return ingredients;
}

export function findIngredientIntelligence(ingredientText: string): IngredientFinding[] {
  const findings = [...INGREDIENT_INTELLIGENCE_RULES, ...additiveFunctionRules]
    .filter((rule) => rule.patterns.some((pattern) => pattern.test(ingredientText)))
    .map((rule) => ({
      rule,
      matchedText: rule.patterns
        .map((pattern) => ingredientText.match(pattern)?.[0])
        .find((match): match is string => Boolean(match)) ?? ingredientText,
    }));

  return findings;
}

export function buildNutritionHealthFindings(
  analysis: ProductAnalysisViewModel,
): NutritionHealthFinding[] {
  const basis = analysis.nutritionBasis === '100ml' ? '100 ml' : '100 g';
  const findings: NutritionHealthFinding[] = [];
  const { nutrition, nutritionPerServing } = analysis;

  if ((nutrition.addedSugarsG ?? 0) > 0 || (nutrition.totalSugarsG ?? 0) > 0) {
    const sugarLabel = nutrition.addedSugarsG !== null
      ? `${formatValue(nutrition.addedSugarsG)} g added sugars${nutrition.totalSugarsG !== null
        ? `; ${formatValue(nutrition.totalSugarsG)} g total sugars`
        : ''}`
      : `${formatValue(nutrition.totalSugarsG)} g total sugars`;
    findings.push({
      id: 'sugar-intake',
      title: 'Sugar and overall diet',
      value: `${sugarLabel} per ${basis}`,
      attention: 'Moderate attention',
      summary: 'WHO recommends limiting free sugars across the whole diet. Frequent high free-sugar intake is associated with dental caries and unhealthy weight gain; this product value alone does not predict disease.',
      exposureContext: nutritionPerServing?.addedSugarsG !== null && nutritionPerServing?.addedSugarsG !== undefined
        ? `The Open Food Facts record also reports ${formatValue(nutritionPerServing.addedSugarsG)} g added sugars per ${analysis.servingSize ?? 'reported serving'}. Total sugars can include naturally occurring sugars and are not equivalent to free sugars.`
        : 'No verified amount per serving is available. The ingredient list cannot establish how much sugar is present, and total sugars are not necessarily all free sugars.',
      relevantGroups: ['People monitoring sugar intake; caregivers considering sugar-sweetened drinks for children under two (WHO advises avoiding sugar-sweetened beverages for this age group).'],
      evidenceStrength: 'Strong',
      referenceIds: ['who-sugars', 'who-caries'],
    });
  }

  const sodiumValue = nutrition.sodiumMg !== null &&
    (nutrition.sodiumMg > 0 || nutrition.saltG === null || nutrition.saltG <= 0)
    ? nutrition.sodiumMg
    : null;
  const saltValue = sodiumValue === null ? nutrition.saltG : null;
  if ((sodiumValue ?? 0) > 0 || (saltValue ?? 0) > 0) {
    findings.push({
      id: 'sodium-intake',
      title: 'Sodium/salt and blood pressure',
      value: sodiumValue !== null
        ? `${formatValue(sodiumValue)} mg sodium per ${basis}`
        : `${formatValue(saltValue)} g salt per ${basis}`,
      attention: 'Moderate attention',
      summary: 'High sodium intake across the diet can raise blood pressure and increase cardiovascular risk. This is a population-level relationship, not a claim that one product causes disease.',
      exposureContext: sodiumValue !== null &&
        nutritionPerServing?.sodiumMg !== null &&
        nutritionPerServing?.sodiumMg !== undefined
        ? `The record reports ${formatValue(nutritionPerServing.sodiumMg)} mg sodium per ${analysis.servingSize ?? 'reported serving'}. WHO recommends adults consume less than 2,000 mg sodium (about 5 g salt) per day.`
        : saltValue !== null &&
          nutritionPerServing?.saltG !== null &&
          nutritionPerServing?.saltG !== undefined
          ? `The record reports ${formatValue(nutritionPerServing.saltG)} g salt per ${analysis.servingSize ?? 'reported serving'}. WHO recommends adults consume less than 5 g salt per day.`
        : 'No verified amount per serving is available. Portion size and sodium from the rest of the diet determine total intake.',
      relevantGroups: ['People who have been advised to monitor sodium intake.'],
      evidenceStrength: 'Strong',
      referenceIds: ['who-sodium'],
    });
  }

  if ((nutrition.saturatedFatG ?? 0) > 0) {
    findings.push({
      id: 'saturated-fat',
      title: 'Saturated fat and dietary pattern',
      value: `${formatValue(nutrition.saturatedFatG)} g per ${basis}`,
      attention: 'Dietary context',
      summary: 'WHO recommends keeping saturated fat below 10% of total energy and replacing it with unsaturated fats where possible. The value in one product is not a daily intake or a product-specific disease prediction.',
      exposureContext: nutritionPerServing?.saturatedFatG !== null && nutritionPerServing?.saturatedFatG !== undefined
        ? `The record reports ${formatValue(nutritionPerServing.saturatedFatG)} g per ${analysis.servingSize ?? 'reported serving'}.`
        : 'No verified amount per serving is available.',
      relevantGroups: ['People comparing dietary fat values or following advice to monitor saturated-fat intake.'],
      evidenceStrength: 'Strong',
      referenceIds: ['who-fat-guideline'],
    });
  }

  if ((nutrition.transFatG ?? 0) > 0) {
    findings.push({
      id: 'trans-fat',
      title: 'Reported trans fat',
      value: `${formatValue(nutrition.transFatG)} g per ${basis}`,
      attention: 'Moderate attention',
      summary: 'WHO advises limiting trans fat and eliminating industrially produced trans fat. Higher overall intake is associated with increased cardiovascular risk; the product record does not identify the source of the reported trans fat.',
      exposureContext: nutritionPerServing?.transFatG !== null && nutritionPerServing?.transFatG !== undefined
        ? `The record reports ${formatValue(nutritionPerServing.transFatG)} g per ${analysis.servingSize ?? 'reported serving'}. The Open Food Facts entry is community-submitted and is not independently verified by IngrelytIQ.`
        : 'No verified amount per serving is available. IngrelytIQ does not calculate total exposure from this per-100 value.',
      relevantGroups: ['People comparing trans-fat values as part of their overall diet.'],
      evidenceStrength: 'Strong',
      referenceIds: ['who-trans-fat', 'who-fat-guideline'],
    });
  }

  if ((nutrition.caffeineMg ?? 0) > 0) {
    findings.push({
      id: 'caffeine',
      title: 'Caffeine and total daily intake',
      value: `${formatValue(nutrition.caffeineMg)} mg per ${basis}`,
      attention: 'Moderate attention',
      summary: 'Caffeine is a stimulant. EFSA notes that effects vary by timing and individual sensitivity; 100 mg may affect sleep in some adults when consumed close to bedtime.',
      exposureContext: nutritionPerServing?.caffeineMg !== null && nutritionPerServing?.caffeineMg !== undefined
        ? `The record reports ${formatValue(nutritionPerServing.caffeineMg)} mg per ${analysis.servingSize ?? 'reported serving'}. EFSA population guidance considers caffeine from all sources, not only this product.`
        : 'No verified caffeine amount per serving is available. Do not estimate a can or package total from the ingredient list.',
      relevantGroups: ['People sensitive to caffeine; children and adolescents; pregnant or breastfeeding people; people advised to limit caffeine.'],
      evidenceStrength: 'Strong',
      referenceIds: ['efsa-caffeine'],
    });
  }

  return findings;
}

export function buildWhoShouldPayAttention(
  analysis: ProductAnalysisViewModel,
  ingredientFindings: IngredientFinding[],
): string[] {
  const groups = new Set<string>();

  if (analysis.allergens.length > 0) {
    groups.add(`People with an allergy to a reported allergen (${analysis.allergens.join(', ')}). Check the package too; missing declarations do not establish absence.`);
  }
  if ((analysis.nutrition.sodiumMg ?? 0) > 0 || (analysis.nutrition.saltG ?? 0) > 0) {
    groups.add('People who have been advised to monitor sodium intake may want to consider the portion and their overall diet.');
  }
  if ((analysis.nutrition.totalSugarsG ?? 0) > 0 || (analysis.nutrition.addedSugarsG ?? 0) > 0) {
    groups.add('People monitoring sugar intake may want to compare the per-100 value with the amount they actually consume.');
  }
  if (ingredientFindings.some(({ rule }) => rule.id === 'caffeine')) {
    groups.add('People who are caffeine-sensitive, pregnant or breastfeeding, children and adolescents, and anyone advised to limit caffeine should consider total caffeine from all sources.');
  }
  if (analysis.dietaryType) {
    groups.add(`People following a ${analysis.dietaryType} diet should check the product's reported dietary label and the package.`);
  }
  ingredientFindings.forEach(({ rule }) => {
    rule.relevantGroups.forEach((group) => groups.add(group));
  });

  return [...groups];
}

export function getHealthReferences(referenceIds: string[]): HealthReference[] {
  const ids = new Set(referenceIds);
  return HEALTH_REFERENCES.filter((reference) => ids.has(reference.id));
}

function additiveRule(
  id: string,
  name: string,
  pattern: RegExp,
  functionDescription: string,
): IngredientIntelligenceRule {
  return {
    id,
    name,
    patterns: [pattern],
    attention: 'Not reviewed',
    function: functionDescription,
    whyUsed: 'The stated technical function is shown only when it is present in the reported ingredient wording; IngrelytIQ does not infer the manufacturer’s reason.',
    evidenceStrength: 'Not reviewed',
    healthContext: noAdditiveReview,
    exposureContext: 'An ingredient list does not disclose the quantity of this additive. IngrelytIQ cannot calculate exposure from its presence alone.',
    regulatoryContext: regulatoryLimitsNote,
    relevantGroups: [],
    referenceIds: ['fssai-regulations', 'jecfa-database'],
  };
}

function formatValue(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return 'Not reported';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
}
