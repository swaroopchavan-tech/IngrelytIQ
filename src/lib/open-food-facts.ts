// Open Food Facts API client — fetches real product data by barcode.
// API docs: https://world.openfoodfacts.org/data

export interface OffNutrient {
  value: number | null;
  unit: string;
}

export interface OffProduct {
  barcode: string;
  name: string;
  brand: string;
  category: string;
  imageUrl: string | null;
  imageSmallUrl: string | null;
  quantity: string;
  servingSize: string;
  ingredients: string;
  allergens: string[];
  labels: string[];
  nutritionGrade: string | null;
  novaGroup: number | null;
  nutritionPer100g: {
    energyKcal: number | null;
    energyKj: number | null;
    fat: number | null;
    saturatedFat: number | null;
    carbohydrates: number | null;
    sugars: number | null;
    protein: number | null;
    salt: number | null;
    sodium: number | null;
    fiber: number | null;
  };
  sourceUrl: string;
  scans?: number;
}

export interface OffLookupResult {
  product: OffProduct | null;
  status: 'found' | 'not_found' | 'error';
  message?: string;
}

function safeNum(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function safeStr(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function splitList(val: unknown): string[] {
  const s = safeStr(val);
  if (!s) return [];
  return s
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export interface OffSearchResult {
  products: OffProduct[];
  count: number;
  status: 'found' | 'not_found' | 'error';
  message?: string;
}

const SEARCH_FIELDS = 'code,product_name,product_name_en,brands,categories,quantity,serving_size,image_url,image_small_url,image_front_small_url,ingredients_text,ingredients_text_en,allergens,allergens_tags,labels,labels_tags,nutrition_grades,nutriscore_grade,nova_group,nutriments,link,url,unique_scans_n';

function dedupeByBarcode(products: OffProduct[]): OffProduct[] {
  const seen = new Set<string>();
  const result: OffProduct[] = [];
  for (const p of products) {
    if (p.barcode && !seen.has(p.barcode)) {
      seen.add(p.barcode);
      result.push(p);
    }
  }
  return result;
}

export async function searchProducts(query: string): Promise<OffSearchResult> {
  const q = query.trim();
  if (!q) {
    return { products: [], count: 0, status: 'not_found', message: 'Please enter a search term.' };
  }

  // If the query is all digits, treat it as a barcode lookup
  if (/^\d{6,14}$/.test(q)) {
    const barcodeResult = await lookupBarcode(q);
    if (barcodeResult.status === 'found' && barcodeResult.product) {
      return { products: [barcodeResult.product], count: 1, status: 'found' };
    }
    // If barcode not found, fall through to text search
  }

  const collectedProducts: OffProduct[] = [];

  // Approach 1: Open Food Facts full-text search (search_terms) — handles
  // product names, brand names, and common aliases. The search is already
  // case-insensitive on the server side.
  try {
    const params = new URLSearchParams({
      search_terms: q,
      page: '1',
      page_size: '20',
      fields: SEARCH_FIELDS,
    });
    const url = `https://world.openfoodfacts.org/api/v2/search?${params.toString()}`;
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'FoodIQ/1.0 (web app)' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.products && data.products.length > 0) {
        const products = data.products
          .map((p: Record<string, unknown>) => parseProduct(p, ''))
          .filter((p: OffProduct) => p.name !== 'Unknown Product');
        collectedProducts.push(...products);
      }
    }
  } catch {
    // Network error — try the next approach
  }

  // Approach 2: If the first search returned nothing or very few results,
  // try splitting multi-word queries and searching by the most distinctive term
  if (collectedProducts.length < 3 && q.includes(' ')) {
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    // Try the last word (often the product type, e.g. "Dairy Milk" -> "Milk")
    // and the first word (often the brand, e.g. "Thums Up" -> "Thums")
    for (const word of words.slice(0, 2)) {
      try {
        const params = new URLSearchParams({
          search_terms: word,
          page: '1',
          page_size: '10',
          fields: SEARCH_FIELDS,
        });
        const url = `https://world.openfoodfacts.org/api/v2/search?${params.toString()}`;
        const res = await fetch(url, {
          headers: { 'Accept': 'application/json', 'User-Agent': 'FoodIQ/1.0 (web app)' },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.products && data.products.length > 0) {
            const products = data.products
              .map((p: Record<string, unknown>) => parseProduct(p, ''))
              .filter((p: OffProduct) =>
                p.name !== 'Unknown Product' &&
                // Relevance filter: product name or brand must contain the
                // original query or the individual word (case-insensitive)
                p.name.toLowerCase().includes(q.toLowerCase()) ||
                p.name.toLowerCase().includes(word.toLowerCase()) ||
                p.brand.toLowerCase().includes(word.toLowerCase())
              );
            collectedProducts.push(...products);
          }
        }
      } catch {
        // continue to next word
      }
    }
  }

  // Deduplicate and sort by popularity (unique_scans_n = how many OFF users
  // have scanned this product — a good proxy for relevance)
  const unique = dedupeByBarcode(collectedProducts);
  unique.sort((a, b) => {
    const aScan = (a as OffProduct & { scans?: number }).scans ?? 0;
    const bScan = (b as OffProduct & { scans?: number }).scans ?? 0;
    return bScan - aScan;
  });

  if (unique.length === 0) {
    return { products: [], count: 0, status: 'not_found', message: `No products found for "${q}" in the Open Food Facts database.` };
  }

  return { products: unique.slice(0, 12), count: unique.length, status: 'found' };
}

function parseProduct(p: Record<string, unknown>, fallbackCode: string): OffProduct {
  const nutriments = (p.nutriments || {}) as Record<string, unknown>;
  const name = safeStr(p.product_name_en) || safeStr(p.product_name) || 'Unknown Product';
  const brand = safeStr(p.brands) || 'Unknown Brand';
  const category = safeStr(p.categories) || 'Uncategorized';
  const ingredients = safeStr(p.ingredients_text_en) || safeStr(p.ingredients_text) || '';
  const allergens = splitList(p.allergens);
  const allergensTags = ((p.allergens_tags as string[]) || []).map((t: string) => t.replace(/^en:/, ''));
  const labels = splitList(p.labels);
  const labelsTags = ((p.labels_tags as string[]) || []).map((t: string) => t.replace(/^en:/, ''));
  const allAllergens = [...new Set([...allergens, ...allergensTags])].filter((a) => a);
  const allLabels = [...new Set([...labels, ...labelsTags])].filter((l) => l);

  const energyKcal = safeNum(nutriments['energy-kcal_100g']) ?? safeNum(nutriments['energy-kcal']);
  const energyKj = safeNum(nutriments['energy_100g']) ?? safeNum(nutriments['energy']);
  const code = safeStr(p.code) || fallbackCode;

  return {
    barcode: code,
    name,
    brand,
    category,
    imageUrl: safeStr(p.image_url) || safeStr(p.image_front_small_url) || null,
    imageSmallUrl: safeStr(p.image_small_url) || null,
    quantity: safeStr(p.quantity) || 'Not specified',
    servingSize: safeStr(p.serving_size) || 'Not specified',
    ingredients,
    allergens: allAllergens,
    labels: allLabels,
    nutritionGrade: safeStr(p.nutriscore_grade) || safeStr(p.nutrition_grades) || null,
    novaGroup: safeNum(p.nova_group),
    nutritionPer100g: {
      energyKcal,
      energyKj,
      fat: safeNum(nutriments['fat_100g']),
      saturatedFat: safeNum(nutriments['saturated-fat_100g']),
      carbohydrates: safeNum(nutriments['carbohydrates_100g']),
      sugars: safeNum(nutriments['sugars_100g']),
      protein: safeNum(nutriments['proteins_100g']),
      salt: safeNum(nutriments['salt_100g']),
      sodium: safeNum(nutriments['sodium_100g']),
      fiber: safeNum(nutriments['fiber_100g']),
    },
    sourceUrl: safeStr(p.link) || safeStr(p.url) || `https://world.openfoodfacts.org/product/${code}`,
    scans: safeNum(p.unique_scans_n) ?? 0,
  };
}

export async function lookupBarcode(barcode: string): Promise<OffLookupResult> {
  const clean = barcode.trim().replace(/\s/g, '');
  if (!clean) {
    return { product: null, status: 'error', message: 'Please enter a barcode number.' };
  }

  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json?fields=code,product_name,product_name_en,brands,categories,quantity,serving_size,image_url,image_small_url,image_front_small_url,ingredients_text,ingredients_text_en,allergens,allergens_tags,labels,labels_tags,nutrition_grades,nutriscore_grade,nova_group,nutriments,link,url,unique_scans_n`;

  try {
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'FoodIQ/1.0 (web app)' },
    });

    if (!res.ok) {
      return { product: null, status: 'error', message: `Open Food Facts returned an error (HTTP ${res.status}). Please try again.` };
    }

    const data = await res.json();

    if (data.status === 0 || !data.product) {
      return { product: null, status: 'not_found', message: `No product found for barcode ${clean} in the Open Food Facts database. This product may not have been added yet.` };
    }

    const product = parseProduct(data.product, clean);
    return { product, status: 'found' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return { product: null, status: 'error', message: `Could not reach Open Food Facts: ${msg}. Please check your connection and try again.` };
  }
}
