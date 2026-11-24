import assert from 'node:assert/strict';
import test from 'node:test';
import { GET } from '../app/api/featured-products/route.ts';
import { FEATURED_BRANDS } from './featured-products.ts';

test('featured route returns available verified records when one brand lookup is unavailable', async () => {
  const originalFetch = globalThis.fetch;
  const originalConsoleError = console.error;
  let activeRequests = 0;
  let maxConcurrentRequests = 0;
  console.error = () => {};
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    const tag = url.searchParams.get('brands_tags');
    const fields = url.searchParams.get('fields').split(',');
    for (const field of ['image_url', 'image_front_url', 'image_front_small_url', 'image_small_url']) {
      assert.ok(fields.includes(field));
    }
    const brand = FEATURED_BRANDS.find((item) => item.tags.join('|') === tag);
    assert.ok(brand);
    activeRequests += 1;
    maxConcurrentRequests = Math.max(maxConcurrentRequests, activeRequests);
    await new Promise((resolve) => setTimeout(resolve, 5));
    activeRequests -= 1;

    if (brand.id === 'oreo') return new Response('', { status: 503 });

    return Response.json({
      products: [{
        code: `890000000000${FEATURED_BRANDS.indexOf(brand) + 1}`,
        product_name: `${brand.name} product record`,
        brands: brand.name,
        brands_tags: [brand.tags[0]],
        image_url: `https://images.openfoodfacts.org/images/products/${brand.id}.jpg`,
      }],
    });
  };

  try {
    const response = await GET();
    const { products } = await response.json();

    assert.equal(response.status, 200);
    assert.ok(maxConcurrentRequests > 1);
    assert.equal(products.find(({ id }) => id === 'oreo')?.product, null);
    for (const id of ['coca-cola', 'red-bull', 'lays']) {
      const product = products.find((item) => item.id === id)?.product;
      assert.equal(product?.name, `${FEATURED_BRANDS.find((brand) => brand.id === id).name} product record`);
      assert.match(product?.barcode ?? '', /^\d{13}$/);
      assert.match(product?.imageUrl ?? '', new RegExp(`${id}\\.jpg$`));
      assert.equal(product?.nutritionPer100g.energyKcal, null);
    }
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
  }
});
