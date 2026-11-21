import type { OffProduct } from './open-food-facts';

export const FEATURED_BRANDS = [
  { id: 'coca-cola', name: 'Coca-Cola – Original', barcode: '5449000000996' },
  { id: 'oreo', name: 'Oreo – Original', barcode: '7622202225512' },
  {
    id: 'lays',
    name: "Lay's – American Style Cream & Onion (India)",
    barcode: '8901491502030',
  },
  { id: 'red-bull', name: 'Red Bull – Original', barcode: '90162602' },
] as const;

export interface FeaturedProduct {
  id: (typeof FEATURED_BRANDS)[number]['id'];
  brandName: string;
  product: OffProduct | null;
}

export interface FeaturedProductRecord {
  product: OffProduct;
  countriesTags: string[];
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function matchesRequestedVariant(
  id: FeaturedProduct['id'],
  record: FeaturedProductRecord,
): boolean {
  const name = normalize(record.product.name);
  const brand = normalize(record.product.brand);

  switch (id) {
    case 'coca-cola':
      return name.includes('coca cola') && brand.includes('coca cola') &&
        !/\b(zero|diet|sugar free|light|cherry|vanilla)\b/.test(name);
    case 'oreo':
      return name.includes('oreo') && name.includes('original');
    case 'lays':
      return brand.includes('lay s') &&
        name.includes('american style') &&
        name.includes('cream') &&
        name.includes('onion') &&
        record.countriesTags.some((tag) => normalize(tag.replace(/^en:/, '')) === 'india');
    case 'red-bull':
      return brand.includes('red bull') && name.includes('energy drink') &&
        !/\b(zero|sugar free|sugarfree|light|watermelon|tropical)\b/.test(name);
  }
}

export function selectFeaturedProducts(records: FeaturedProductRecord[]): FeaturedProduct[] {
  return FEATURED_BRANDS.map((featured) => {
    const record = records.find((candidate) =>
      candidate.product.barcode === featured.barcode &&
      Boolean(candidate.product.imageUrl) &&
      matchesRequestedVariant(featured.id, candidate),
    );

    return {
      id: featured.id,
      brandName: featured.name,
      product: record?.product ?? null,
    };
  });
}
