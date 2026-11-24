import assert from 'node:assert/strict';
import test from 'node:test';
import { parseOpenFoodFactsProduct } from './open-food-facts.ts';
import { toProductAnalysisViewModel } from './product-analysis.ts';

test('demo product analysis retains its existing values', () => {
  const demo = {
    id: 'biscuit-atta-digestive',
    name: 'Whole Wheat "Digestive" Biscuits',
    brand: 'Leading Indian Bakery Brand',
    category: 'Biscuits & Cookies',
    barcode: '8901030383838',
    packSize: '100 g',
    servingSize: '25 g (approx. 2 biscuits)',
    dietaryType: 'veg',
    fssaiNumber: '10012011000168',
    nutrition: {
      energyKcal: 480,
      proteinG: 7.8,
      carbohydratesG: 68,
      totalSugarsG: 22.5,
      addedSugarsG: 20,
      dietaryFiberG: 6.2,
      totalFatG: 19.5,
      saturatedFatG: 9.2,
      transFatG: 0.05,
      sodiumMg: 420,
    },
    ingredients: [{ name: 'Refined Wheat Flour', percentage: 38.5, category: 'base', flag: 'caution' }],
    allergens: ['Wheat'],
    insights: {
      palmOilDetected: true,
      palmOilDetail: 'Palm oil detail',
      addedSugarLevel: 'high',
      sodiumLevel: 'moderate',
      transFatFree: true,
      novaGroup: 4,
      novaLabel: 'Ultra-Processed Food (UPF)',
      frontOfPackRealityCheck: 'Demo label analysis',
    },
    certifications: ['FSSAI Mandated Label'],
  };
  const analysis = toProductAnalysisViewModel(demo);

  assert.equal(analysis.source, 'demo');
  assert.equal(analysis.name, demo.name);
  assert.equal(analysis.fssaiNumber, demo.fssaiNumber);
  assert.equal(analysis.nutrition.addedSugarsG, demo.nutrition.addedSugarsG);
  assert.equal(analysis.nutrition.transFatG, demo.nutrition.transFatG);
  assert.equal(analysis.ingredients?.[0].percentage, 38.5);
});

test('Open Food Facts data maps known values and leaves unsupported analysis unavailable', () => {
  const analysis = toProductAnalysisViewModel({
    barcode: '7622300336738',
    name: 'Oreo Original',
    brand: 'Oreo',
    category: 'Biscuits',
    imageUrl: 'https://images.example.test/oreo.jpg',
    imageSmallUrl: null,
    quantity: '154 g',
    servingSize: '29 g',
    ingredients: 'Wheat flour, palm oil, sugar',
    allergens: ['Wheat'],
    labels: ['vegetarian'],
    nutritionGrade: null,
    novaGroup: 4,
    nutritionPer100g: {
      energyKcal: 480,
      energyKj: 2000,
      fat: 20,
      saturatedFat: 10,
      carbohydrates: 70,
      sugars: 30,
      protein: 6,
      salt: 1,
      sodium: 0.4,
      fiber: 3,
    },
    sourceUrl: 'https://world.openfoodfacts.org/product/7622300336738',
  });

  assert.equal(analysis.source, 'open-food-facts');
  assert.equal(analysis.imageUrl, 'https://images.example.test/oreo.jpg');
  assert.equal(analysis.dietaryType, 'veg');
  assert.equal(analysis.nutrition.energyKcal, 480);
  assert.equal(analysis.nutrition.sodiumMg, 400);
  assert.equal(analysis.nutrition.totalSugarsG, 30);
  assert.equal(analysis.nutrition.addedSugarsG, null);
  assert.equal(analysis.nutrition.transFatG, null);
  assert.equal(analysis.fssaiNumber, null);
  assert.equal(analysis.palmOilStatus, 'present');
  assert.equal(analysis.ingredients, null);
  assert.equal(analysis.ingredientText, 'Wheat flour, palm oil, sugar');
  assert.deepEqual(analysis.certifications, []);
});

test('missing Open Food Facts data is not interpreted as a negative claim', () => {
  const analysis = toProductAnalysisViewModel({
    barcode: '8900000000000',
    name: 'Unknown Biscuit',
    brand: 'Unknown Brand',
    category: 'Uncategorized',
    imageUrl: null,
    imageSmallUrl: null,
    quantity: 'Not specified',
    servingSize: 'Not specified',
    ingredients: '',
    allergens: [],
    labels: [],
    nutritionGrade: null,
    novaGroup: null,
    nutritionPer100g: {
      energyKcal: null,
      energyKj: null,
      fat: null,
      saturatedFat: null,
      carbohydrates: null,
      sugars: null,
      protein: null,
      salt: null,
      sodium: null,
      fiber: null,
    },
    sourceUrl: 'https://world.openfoodfacts.org/product/8900000000000',
  });

  assert.equal(analysis.brand, null);
  assert.equal(analysis.category, null);
  assert.equal(analysis.packSize, null);
  assert.equal(analysis.dietaryType, null);
  assert.equal(analysis.palmOilStatus, 'not-verified');
  assert.equal(analysis.nutrition.addedSugarsG, null);
  assert.equal(analysis.nutrition.transFatG, null);
  assert.equal(analysis.fssaiNumber, null);
  assert.equal(analysis.novaGroup, null);
});

test('Open Food Facts sodium conversion is displayed as whole milligrams', () => {
  const analysis = toProductAnalysisViewModel({
    barcode: '7622300336738',
    name: 'Oreo Original',
    brand: 'Oreo',
    category: 'Biscuits',
    imageUrl: null,
    imageSmallUrl: null,
    quantity: '154 g',
    servingSize: 'Not specified',
    ingredients: '',
    allergens: [],
    labels: [],
    nutritionGrade: null,
    novaGroup: null,
    nutritionPer100g: {
      energyKcal: null,
      energyKj: null,
      fat: null,
      saturatedFat: null,
      carbohydrates: null,
      sugars: null,
      protein: null,
      salt: null,
      sodium: 0.350877192982456,
      fiber: null,
    },
    sourceUrl: null,
  });

  assert.equal(analysis.nutrition.sodiumMg, 351);
});

test('parses category tags, per-serving nutrition, and reported caffeine units without guessing', () => {
  const parsed = parseOpenFoodFactsProduct({
    code: '9002490100070',
    product_name: 'Energy Drink',
    categories_tags_en: ['en:beverages', 'en:energy-drinks'],
    nutrition_data_per: '100ml',
    nutriments: {
      'energy-kcal_100ml': 46,
      'sugars_100ml': 11,
      'added-sugars_100ml': 11,
      'caffeine_100ml': 0.032,
      'caffeine_serving': 0.08,
      'caffeine_unit': 'g',
    },
  });
  const analysis = toProductAnalysisViewModel(parsed);

  assert.deepEqual(parsed.categoriesTags, ['beverages', 'energy-drinks']);
  assert.equal(analysis.nutritionBasis, '100ml');
  assert.equal(analysis.nutrition.caffeineMg, 32);
  assert.equal(analysis.nutritionPerServing?.caffeineMg, 80);

  const unknownUnit = parseOpenFoodFactsProduct({
    code: '9002490100071',
    product_name: 'Unknown caffeine unit',
    nutriments: { caffeine_100g: 5, caffeine_unit: 'unknown' },
  });
  assert.equal(unknownUnit.nutritionPer100g.caffeineMg, null);
});

test('normalizes Open Food Facts front-image variants and rejects non-Open Food Facts image hosts', () => {
  const parsed = parseOpenFoodFactsProduct({
    code: '9000000000000',
    product_name: 'Image field test',
    image_url: 'javascript:alert(1)',
    image_front_url: 'http://images.openfoodfacts.org/images/products/front.jpg',
    image_front_small_url: 'https://images.openfoodfacts.org/images/products/front-small.jpg',
    image_small_url: '//images.openfoodfacts.org/images/products/small.jpg',
    image_front_thumb_url: 'https://untrusted.example.test/front-thumb.jpg',
  });

  assert.deepEqual(parsed.imageUrls, [
    'https://images.openfoodfacts.org/images/products/front.jpg',
    'https://images.openfoodfacts.org/images/products/front-small.jpg',
    'https://images.openfoodfacts.org/images/products/small.jpg',
  ]);
  assert.equal(parsed.imageUrl, parsed.imageUrls?.[0]);
  assert.equal(parsed.imageSmallUrl, parsed.imageUrls?.[1]);
});