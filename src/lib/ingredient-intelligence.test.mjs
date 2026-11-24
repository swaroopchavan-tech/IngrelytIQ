import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildNutritionHealthFindings,
  buildWhoShouldPayAttention,
  findIngredientIntelligence,
  getHealthReferences,
  splitIngredientText,
} from './ingredient-intelligence.ts';

function analysis(overrides = {}) {
  return {
    nutritionBasis: '100ml',
    nutrition: {
      energyKcal: null,
      proteinG: null,
      carbohydratesG: null,
      totalSugarsG: null,
      addedSugarsG: null,
      dietaryFiberG: null,
      totalFatG: null,
      saturatedFatG: null,
      transFatG: null,
      sodiumMg: null,
      saltG: null,
      caffeineMg: null,
    },
    nutritionPerServing: null,
    servingSize: '250 ml',
    allergens: [],
    dietaryType: null,
    ...overrides,
  };
}

test('ingredient splitting keeps commas inside parentheses together', () => {
  assert.deepEqual(
    splitIngredientText('Wheat flour, vegetable oil (palm oil, sunflower oil), sugar; INS 500(ii)'),
    ['Wheat flour', 'vegetable oil (palm oil, sunflower oil)', 'sugar', 'INS 500(ii)'],
  );
});

test('sodium bicarbonate is described as an additive function, not misidentified as salt', () => {
  const findings = findIngredientIntelligence('Sodium bicarbonate (INS 500(ii))');
  assert.ok(findings.some(({ rule }) => rule.id === 'ins-500ii'));
  assert.equal(findings.some(({ rule }) => rule.id === 'sodium-salt'), false);
});

test('unreviewed additive matches do not imply harm, safety, or a permitted quantity', () => {
  const finding = findIngredientIntelligence('INS 150d')[0];
  assert.equal(finding.rule.attention, 'Not reviewed');
  assert.match(finding.rule.healthContext, /not.*harmful.*risk-free/i);
  assert.match(finding.rule.regulatoryContext, /does not infer a permitted level/i);
  assert.ok(getHealthReferences(finding.rule.referenceIds).length > 0);
});

test('health findings use reported per-100 and serving data without conflating total and added sugars', () => {
  const findings = buildNutritionHealthFindings(analysis({
    nutrition: {
      ...analysis().nutrition,
      totalSugarsG: 5,
      addedSugarsG: 0,
      sodiumMg: 100,
      saltG: 0.25,
    },
    nutritionPerServing: {
      energyKcal: null,
      proteinG: null,
      carbohydratesG: null,
      totalSugarsG: 12.5,
      addedSugarsG: 0,
      dietaryFiberG: null,
      totalFatG: null,
      saturatedFatG: null,
      transFatG: null,
      sodiumMg: 250,
      saltG: null,
      caffeineMg: null,
    },
  }));

  const sugar = findings.find(({ id }) => id === 'sugar-intake');
  const sodium = findings.find(({ id }) => id === 'sodium-intake');
  assert.match(sugar.value, /0 g added sugars; 5 g total sugars per 100 ml/);
  assert.match(sugar.exposureContext, /0 g added sugars per 250 ml/);
  assert.match(sodium.value, /100 mg sodium per 100 ml/);
  assert.match(sodium.exposureContext, /250 mg sodium per 250 ml/);
});

test('zero-only nutrient values do not create an attention finding or imply elevated exposure', () => {
  const productAnalysis = analysis({
    nutrition: {
      ...analysis().nutrition,
      totalSugarsG: 0,
      addedSugarsG: 0,
      sodiumMg: 0,
      saltG: 0,
      saturatedFatG: 0,
      transFatG: 0,
      caffeineMg: 0,
    },
  });
  assert.deepEqual(buildNutritionHealthFindings(productAnalysis), []);
  assert.deepEqual(buildWhoShouldPayAttention(productAnalysis, []), []);
});
