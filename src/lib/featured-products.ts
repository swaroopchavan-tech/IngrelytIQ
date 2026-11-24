import { lookupBarcode, type OffLookupResult, type OffProduct } from './open-food-facts';

export const FEATURED_BRANDS = [
  {
    id: 'coca-cola',
    name: 'Coca-Cola',
    tags: ['coca-cola'],
    productName: 'Coca-Cola Zero Sugar',
    variant: 'Zero Sugar',
    barcode: '5449000214799',
    imageUrl: 'https://images.openfoodfacts.org/images/products/544/900/021/4799/front_en.363.400.jpg',
  },
  {
    id: 'oreo',
    name: 'Oreo',
    tags: ['oreo'],
    productName: 'Oreo',
    variant: 'Original vanilla-cream biscuits',
    barcode: '7622300744663',
    imageUrl: 'https://images.openfoodfacts.org/images/products/762/230/074/4663/front_it.241.400.jpg',
  },
  {
    id: 'red-bull',
    name: 'Red Bull',
    tags: ['red-bull'],
    productName: 'Red Bull Energy Drink',
    variant: 'Energy Drink',
    barcode: '9002490100070',
    imageUrl: 'https://images.openfoodfacts.org/images/products/900/249/010/0070/front_en.245.400.jpg',
  },
  {
    id: 'lays',
    name: "Lay's",
    tags: ['lays', 'lay-s'],
    productName: "Lay's French Natural-Flavour Potato Chips",
    variant: 'Paysanne Nature · 155 g',
    barcode: '3168930168133',
    imageUrl: 'https://images.openfoodfacts.org/images/products/316/893/016/8133/front_fr.40.400.jpg',
  },
] as const;

export type FeaturedProductPresentation = (typeof FEATURED_BRANDS)[number];

export interface FeaturedProduct {
  id: (typeof FEATURED_BRANDS)[number]['id'];
  brandName: string;
  product: OffProduct | null;
}

export interface FeaturedProductRecord {
  product: OffProduct;
  brandTags: string[];
}

const FEATURED_LOOKUP_CACHE_MS = 5 * 60 * 1000;
const featuredLookupCache = new Map<string, { result: OffLookupResult; expiresAt: number }>();
const featuredLookupsInFlight = new Map<string, Promise<OffLookupResult>>();

export function lookupFeaturedProduct(
  barcode: string,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {},
): Promise<OffLookupResult> {
  const cached = featuredLookupCache.get(barcode);
  if (!options.forceRefresh && cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.result);
  }

  const inFlight = featuredLookupsInFlight.get(barcode);
  if (!options.forceRefresh && inFlight) return inFlight;

  if (options.forceRefresh) featuredLookupCache.delete(barcode);
  const request = lookupBarcode(barcode, options.signal).then((result) => {
    if (result.status === 'found' || result.status === 'not_found') {
      featuredLookupCache.set(barcode, { result, expiresAt: Date.now() + FEATURED_LOOKUP_CACHE_MS });
    }
    return result;
  }).finally(() => {
    if (featuredLookupsInFlight.get(barcode) === request) {
      featuredLookupsInFlight.delete(barcode);
    }
  });

  featuredLookupsInFlight.set(barcode, request);
  return request;
}

function normalizedTags(tags: string[]): string[] {
  return tags.map((tag) => tag.toLowerCase().replace(/^\w{2}:/, '').replace(/_/g, '-').trim());
}

export function selectFeaturedProducts(records: FeaturedProductRecord[]): FeaturedProduct[] {
  return FEATURED_BRANDS.map((brand) => {
    const candidates = records
      .filter((record) => normalizedTags(record.brandTags).some((tag) => (brand.tags as readonly string[]).includes(tag)))
      .map((record) => record.product)
      .filter((product) =>
        product.name !== 'Unknown Product' &&
        /^\d{8,14}$/.test(product.barcode) &&
        Boolean(product.imageUrls?.length || product.imageUrl || product.imageSmallUrl),
      )
      .sort((left, right) => (right.scans ?? 0) - (left.scans ?? 0));

    return {
      id: brand.id,
      brandName: brand.name,
      product: candidates[0] ?? null,
    };
  });
}