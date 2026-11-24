import assert from 'node:assert/strict';
import test from 'node:test';
import { searchCategoryProducts } from './open-food-facts.ts';
import {
  buildAlternativeRecommendations,
  getIngredientListing,
  getRecommendationCategoryTag,
} from './product-recommendations.ts';

function offProduct({
  barcode,
  name,
  category = 'Biscuits',
  categoriesTags = ['Biscuits'],
  imageUrl = `https://images.example/${barcode}.jpg`,
  sugar = 20,
  addedSugar = null,
  saturatedFat = 5,
  fat = 7,
  sodium = 120,
  protein = 5,
  fiber = 2,
}) {
  return {
    barcode,
    name,
    brand: 'Test brand',
    category,
    categoriesTags,
    imageUrl,
    imageSmallUrl: imageUrl,
    quantity: '100 g',
    servingSize: '30 g',
    ingredients: 'Wheat flour, sugar, vegetable oil',
    allergens: ['Wheat'],
    labels: [],
    nutritionGrade: null,
    novaGroup: null,
    nutritionPer100g: {
      energyKcal: null,
      energyKj: null,
      fat,
      saturatedFat,
      transFat: null,
      carbohydrates: null,
      sugars: sugar,
      addedSugars: addedSugar,
      protein,
      salt: null,
      sodium,
      fiber,
    },
    sourceUrl: `https://world.openfoodfacts.org/product/${barcode}`,
  };
}

test('category search requests real Open Food Facts records with category tags', async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl;
  globalThis.fetch = async (input) => {
    requestUrl = new URL(String(input));
    return new Response(JSON.stringify({
      count: 1,
      products: [{
        code: '8901234567890',
        product_name: 'Category Biscuit',
        brands: 'Test brand',
        categories: 'Biscuits',
        categories_tags_en: ['Snacks', 'Biscuits'],
        image_url: 'https://images.example/category-biscuit.jpg',
        nutriments: { sugars_100g: 12, 'saturated-fat_100g': 2, sodium_100g: 0.1 },
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  try {
    const result = await searchCategoryProducts('biscuits');
    assert.equal(requestUrl.pathname, '/api/v2/search');
    assert.equal(requestUrl.searchParams.get('categories_tags_en'), 'biscuits');
    assert.match(requestUrl.searchParams.get('fields'), /categories_tags_en/);
    assert.equal(result.status, 'found');
    assert.deepEqual(result.products[0].categoriesTags, ['Snacks', 'Biscuits']);
    assert.equal(result.products[0].nutritionPer100g.sugars, 12);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('category tags are preferred, with a reported category fallback for Open Food Facts records', () => {
  const tagged = offProduct({
    barcode: '8901234567890',
    name: 'Tagged biscuits',
    categoriesTags: ['Snacks', 'Sweet snacks', 'Biscuits', 'Filled biscuits', 'Des'],
  });
  assert.equal(getRecommendationCategoryTag(tagged), 'filled-biscuits');
  assert.equal(getRecommendationCategoryTag(offProduct({
    barcode: '8901234567891',
    name: 'Untagged biscuits',
    categoriesTags: [],
    category: 'Biscuits & Cookies',
  })), 'biscuits');
  assert.equal(getRecommendationCategoryTag(offProduct({
    barcode: '8901234567892',
    name: 'Generic snacks',
    categoriesTags: [],
    category: 'Snacks',
  })), null);
});

test('recommendations require same-category records, usable images, and supported non-worsening nutrition comparisons', () => {
  const original = offProduct({
    barcode: '8901234567890',
    name: 'Original biscuit',
    sugar: 20,
    saturatedFat: 5,
    sodium: 120,
  });
  const better = offProduct({
    barcode: '8901234567891',
    name: 'Alternative biscuit',
    sugar: 12,
    saturatedFat: 3,
    sodium: 100,
    fat: 8,
    protein: 6,
  });
  const worseTradeoff = offProduct({
    barcode: '8901234567892',
    name: 'Higher sodium biscuit',
    sugar: 10,
    saturatedFat: 3,
    sodium: 150,
  });
  const wrongCategory = offProduct({
    barcode: '8901234567893',
    name: 'Wrong category',
    categoriesTags: ['Crackers'],
  });
  const noImage = offProduct({
    barcode: '8901234567894',
    name: 'No image biscuit',
    imageUrl: null,
  });

  const recommendations = buildAlternativeRecommendations(
    original,
    [original, worseTradeoff, wrongCategory, noImage, better],
    'biscuits',
  );

  assert.deepEqual(recommendations.map((item) => item.product.name), ['Alternative biscuit']);
  assert.deepEqual(recommendations[0].lowerPriorityMetrics, ['Total sugars', 'Saturated fat', 'Sodium']);
  assert.deepEqual(recommendations[0].higherMetrics, ['Total fat', 'Protein']);
  assert.ok(recommendations[0].missingMetrics.includes('Added sugars (reported separately)'));
});

test('zero remains a reported value and added sugar is compared only when both products report it', () => {
  const original = offProduct({
    barcode: '8901234567890',
    name: 'Original biscuit',
    sugar: null,
    addedSugar: 4,
    saturatedFat: 5,
    sodium: null,
  });
  const alternative = offProduct({
    barcode: '8901234567891',
    name: 'Alternative biscuit',
    sugar: null,
    addedSugar: 0,
    saturatedFat: 3,
    sodium: null,
    fiber: null,
  });

  const recommendations = buildAlternativeRecommendations(original, [alternative], 'biscuits');
  assert.equal(recommendations.length, 1);
  assert.deepEqual(recommendations[0].lowerPriorityMetrics, [
    'Added sugars (reported separately)',
    'Saturated fat',
  ]);
  const addedSugar = recommendations[0].metrics.find((metric) => metric.key === 'addedSugarsG');
  assert.equal(addedSugar.original, 4);
  assert.equal(addedSugar.alternative, 0);
  assert.equal(addedSugar.direction, 'lower');
  assert.ok(recommendations[0].missingMetrics.includes('Sodium'));
  assert.equal(getIngredientListing(alternative), 'Wheat flour, sugar, vegetable oil');
});

test('an increase in separately reported added sugar prevents a recommendation', () => {
  const original = offProduct({
    barcode: '8901234567890',
    name: 'Original biscuit',
    sugar: 20,
    addedSugar: 4,
    saturatedFat: 5,
    sodium: 120,
  });
  const alternative = offProduct({
    barcode: '8901234567891',
    name: 'Alternative biscuit',
    sugar: 10,
    addedSugar: 6,
    saturatedFat: 3,
    sodium: 100,
  });

  assert.deepEqual(buildAlternativeRecommendations(original, [alternative], 'biscuits'), []);
});
