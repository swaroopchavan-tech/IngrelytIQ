import { unstable_cache } from 'next/cache';
import { FEATURED_BRANDS, selectFeaturedProducts, type FeaturedProductRecord } from '@/lib/featured-products';
import { parseOpenFoodFactsProduct } from '@/lib/open-food-facts';

const FEATURED_PRODUCTS_CACHE_SECONDS = 24 * 60 * 60;
const FEATURED_PRODUCT_FIELDS = [
  'code',
  'product_name',
  'product_name_en',
  'brands',
  'countries_tags',
  'categories',
  'quantity',
  'serving_size',
  'image_url',
  'image_small_url',
  'image_front_small_url',
  'ingredients_text',
  'ingredients_text_en',
  'allergens',
  'allergens_tags',
  'labels',
  'labels_tags',
  'nutrition_grades',
  'nutriscore_grade',
  'nova_group',
  'nutriments',
  'nutrition_data_per',
  'last_modified_t',
  'link',
  'url',
].join(',');

const getCachedFeaturedRecord = unstable_cache(
  async (barcode: string): Promise<FeaturedProductRecord> => {
    const params = new URLSearchParams({ fields: FEATURED_PRODUCT_FIELDS });
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?${params}`,
      {
        headers: { Accept: 'application/json', 'User-Agent': 'FoodIQ/1.0 (web app)' },
        cache: 'no-store',
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) throw new Error(`Open Food Facts returned HTTP ${response.status}`);

    const data: unknown = await response.json();
    if (!data || typeof data !== 'object') {
      throw new Error('Open Food Facts returned an invalid featured-product response');
    }

    const result = data as Record<string, unknown>;
    if (result.status !== 1 || !result.product || typeof result.product !== 'object') {
      throw new Error(`Open Food Facts has no product record for barcode ${barcode}`);
    }

    const rawProduct = result.product as Record<string, unknown>;
    return {
      product: parseOpenFoodFactsProduct(rawProduct),
      countriesTags: Array.isArray(rawProduct.countries_tags)
        ? rawProduct.countries_tags.filter((tag): tag is string => typeof tag === 'string')
        : [],
    };
  },
  ['foodiq-featured-product-v3'],
  { revalidate: FEATURED_PRODUCTS_CACHE_SECONDS },
);

export async function GET() {
  const results = await Promise.allSettled(
    FEATURED_BRANDS.map(async (brand) => ({
      brand,
      record: await getCachedFeaturedRecord(brand.barcode),
    })),
  );
  const records = results.flatMap((result) => result.status === 'fulfilled' ? [result.value.record] : []);
  const products = selectFeaturedProducts(records);
  const failedIds = results.flatMap((result, index) => {
    if (result.status === 'fulfilled') return [];
    console.error(`Failed to load featured product ${FEATURED_BRANDS[index].id}:`, result.reason);
    return [FEATURED_BRANDS[index].id];
  });
  const unverifiedIds = products
    .filter((featured) => !featured.product)
    .map((featured) => featured.id);
  unverifiedIds
    .filter((id) => !failedIds.includes(id))
    .forEach((id) => console.error(`Featured product record did not verify for ${id}`));

  if (failedIds.length === FEATURED_BRANDS.length) {
    return Response.json(
      { error: 'Featured product records are temporarily unavailable. Please try again.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return Response.json({
    products,
    temporarilyUnavailableIds: failedIds,
    unverifiedProductIds: unverifiedIds.filter((id) => !failedIds.includes(id)),
  });
}
