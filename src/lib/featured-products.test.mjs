import assert from 'node:assert/strict';
import test from 'node:test';
import { FEATURED_BRANDS, lookupFeaturedProduct, selectFeaturedProducts } from './featured-products.ts';

function record({
  barcode,
  imageUrl = 'https://images.openfoodfacts.org/images/products/product.jpg',
  imageSmallUrl = imageUrl,
  brandTags = ['coca-cola'],
}) {
  return {
    brandTags,
    product: {
      barcode,
      name: 'Coca-Cola Original',
      brand: 'Coca-Cola',
      category: 'Soft drinks',
      categoriesTags: ['beverages'],
      imageUrl,
      imageSmallUrl,
      quantity: '330 ml',
      servingSize: '330 ml',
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
        transFat: null,
        carbohydrates: null,
        sugars: null,
        addedSugars: null,
        protein: null,
        salt: null,
        sodium: null,
        fiber: null,
        caffeineMg: null,
      },
      sourceUrl: `https://world.openfoodfacts.org/product/${barcode}`,
    },
  };
}

test('featured products require a real-looking barcode, image, and matching Open Food Facts brand tag', () => {
  const featured = selectFeaturedProducts([
    record({ barcode: 'invalid' }),
    record({ barcode: '8901234567890', imageUrl: null }),
    record({ barcode: '8901234567891', brandTags: ['other-brand'] }),
    record({ barcode: '8901234567892' }),
  ]);

  assert.equal(featured.find(({ id }) => id === 'coca-cola')?.product?.barcode, '8901234567892');
  assert.equal(featured.find(({ id }) => id === 'oreo')?.product, null);
});

test('a verified Open Food Facts thumbnail can qualify when the full-size image is missing', () => {
  const featured = selectFeaturedProducts([
    record({
      barcode: '8901234567893',
      imageUrl: null,
      imageSmallUrl: 'https://images.openfoodfacts.org/images/products/front_small.jpg',
    }),
  ]);

  assert.equal(featured.find(({ id }) => id === 'coca-cola')?.product?.imageUrl, null);
});

test('featured card presentations are immediate, variant-accurate, and use the previously verified image URLs', () => {
  const expected = [
    ['coca-cola', 'Coca-Cola Zero Sugar', '5449000214799', 'front_en.363.400.jpg'],
    ['oreo', 'Oreo', '7622300744663', 'front_it.241.400.jpg'],
    ['red-bull', 'Red Bull Energy Drink', '9002490100070', 'front_en.245.400.jpg'],
    ['lays', "Lay's French Natural-Flavour Potato Chips", '3168930168133', 'front_fr.40.400.jpg'],
  ];

  assert.deepEqual(FEATURED_BRANDS.map(({ id, productName, barcode }) => [id, productName, barcode]), expected.map((item) => item.slice(0, 3)));
  for (const [id, , , imageFile] of expected) {
    const presentation = FEATURED_BRANDS.find((product) => product.id === id);
    assert.ok(presentation?.imageUrl.endsWith(imageFile));
    assert.equal(new URL(presentation.imageUrl).hostname, 'images.openfoodfacts.org');
  }
});

test('featured product lookup uses the exact barcode and caches successful records until retry is requested', async () => {
  const originalFetch = globalThis.fetch;
  const barcode = '9999999999917';
  let requests = 0;
  globalThis.fetch = async (input) => {
    requests += 1;
    assert.match(String(input), new RegExp(`/product/${barcode}\\.json`));
    return Response.json({
      status: 1,
      product: {
        code: barcode,
        product_name: 'Verified record',
        brands: 'Test brand',
        image_front_small_url: 'https://images.openfoodfacts.org/images/products/front.jpg',
      },
    });
  };

  try {
    const first = await lookupFeaturedProduct(barcode);
    const cached = await lookupFeaturedProduct(barcode);
    const retried = await lookupFeaturedProduct(barcode, { forceRefresh: true });

    assert.equal(first.status, 'found');
    assert.equal(cached.status, 'found');
    assert.equal(retried.status, 'found');
    assert.equal(requests, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a missing Open Food Facts record remains unavailable instead of creating product data', async () => {
  const originalFetch = globalThis.fetch;
  const barcode = '9999999999918';
  globalThis.fetch = async () => Response.json({ status: 0 });

  try {
    const result = await lookupFeaturedProduct(barcode);

    assert.equal(result.status, 'not_found');
    assert.equal(result.product, null);
    assert.match(result.message, new RegExp(barcode));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
