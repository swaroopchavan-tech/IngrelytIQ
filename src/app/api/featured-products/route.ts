import { FEATURED_BRANDS, selectFeaturedProducts, type FeaturedProductRecord } from '@/lib/featured-products';
import { parseOpenFoodFactsProduct } from '@/lib/open-food-facts';

const FEATURED_PRODUCTS_CACHE_SECONDS = 24 * 60 * 60;
const FEATURED_PRODUCT_FIELDS = [
  'code',
  'product_name',
  'product_name_en',
  'brands',
  'brands_tags',
  'categories',
  'categories_tags_en',
  'quantity',
  'serving_size',
  'image_url',
  'image_small_url',
  'image_front_url',
  'image_front_small_url',
  'image_front_thumb_url',
  'image_thumb_url',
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
  'unique_scans_n',
].join(',');

async function getFeaturedProducts() {
  return Promise.all(FEATURED_BRANDS.map(async (brand) => {
    try {
      const params = new URLSearchParams({
        brands_tags: brand.tags.join('|'),
        sort_by: 'unique_scans_n',
        page: '1',
        page_size: '40',
        fields: FEATURED_PRODUCT_FIELDS,
      });
      const response = await fetch(`https://world.openfoodfacts.org/api/v2/search?${params}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'IngrelytIQ/1.0 (web app)' },
        signal: AbortSignal.timeout(10_000),
        next: { revalidate: FEATURED_PRODUCTS_CACHE_SECONDS },
      });

      if (!response.ok) throw new Error(`Open Food Facts returned HTTP ${response.status}`);

      const data: unknown = await response.json();
      if (!data || typeof data !== 'object' || !Array.isArray((data as Record<string, unknown>).products)) {
        throw new Error('Open Food Facts returned an invalid featured-products response');
      }

      const records = (data as { products: unknown[] }).products
        .filter((product): product is Record<string, unknown> => typeof product === 'object' && product !== null)
        .map((product): FeaturedProductRecord => ({
          product: parseOpenFoodFactsProduct(product),
          brandTags: Array.isArray(product.brands_tags)
            ? product.brands_tags.filter((tag): tag is string => typeof tag === 'string')
            : [],
        }));
      const featured = selectFeaturedProducts(records).find((item) => item.id === brand.id);
      return featured ?? {
        id: brand.id,
        brandName: brand.name,
        product: null,
      };
    } catch (error) {
      console.error(`Featured product lookup failed for ${brand.name}`, error);
      return {
        id: brand.id,
        brandName: brand.name,
        product: null,
      };
    }
  }));
}

export async function GET() {
  const products = await getFeaturedProducts();
  return Response.json({ products }, { headers: { 'Cache-Control': 'no-store' } });
}