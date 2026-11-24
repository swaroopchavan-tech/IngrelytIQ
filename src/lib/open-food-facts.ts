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
  categoriesTags?: string[];
  nutritionBasis?: '100g' | '100ml';
  lastModifiedAt?: string | null;
  imageUrls?: string[];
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
    transFat: number | null;
    carbohydrates: number | null;
    sugars: number | null;
    addedSugars: number | null;
    protein: number | null;
    salt: number | null;
    sodium: number | null;
    fiber: number | null;
    caffeineMg: number | null;
  };
  nutritionPerServing?: {
    energyKcal: number | null;
    energyKj: number | null;
    fat: number | null;
    saturatedFat: number | null;
    transFat: number | null;
    carbohydrates: number | null;
    sugars: number | null;
    addedSugars: number | null;
    protein: number | null;
    salt: number | null;
    sodium: number | null;
    fiber: number | null;
    caffeineMg: number | null;
  } | null;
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

function safeImageUrl(value: unknown): string | null {
  const rawUrl = safeStr(value);
  if (!rawUrl) return null;

  try {
    const url = new URL(rawUrl.startsWith('//') ? `https:${rawUrl}` : rawUrl);
    const isOpenFoodFactsHost = url.hostname === 'openfoodfacts.org' ||
      url.hostname.endsWith('.openfoodfacts.org');
    if (isOpenFoodFactsHost && url.protocol === 'https:') return url.href;
    if (isOpenFoodFactsHost && url.protocol === 'http:') {
      url.protocol = 'https:';
      return url.href;
    }
  } catch {
    return null;
  }

  return null;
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
  status: 'found' | 'not_found' | 'error' | 'unavailable';
  message?: string;
}

const SEARCH_FIELDS = 'code,product_name,product_name_en,brands,categories,categories_tags_en,categories_tags,quantity,serving_size,image_url,image_small_url,image_front_url,image_front_small_url,image_front_thumb_url,image_thumb_url,ingredients_text,ingredients_text_en,allergens,allergens_tags,labels,labels_tags,nutrition_grades,nutriscore_grade,nova_group,nutriments,nutrition_data_per,last_modified_t,link,url,unique_scans_n';
const SEARCH_CACHE_TTL_MS = 60_000;
const SEARCH_CACHE_MAX_ENTRIES = 50;
const SEARCH_REQUEST_INTERVAL_MS = 6_000;
const SEARCH_REQUEST_TIMEOUT_MS = 10_000;
const MAX_SEARCH_RETRIES = 2;
const SEARCH_RETRY_BASE_DELAY_MS = 3_000;
const SEARCH_RETRY_JITTER_MS = 1_000;

type SearchFailure = { status: 'error' | 'unavailable'; message: string };
type SearchFetchResult = { products: OffProduct[]; failure?: SearchFailure };

const searchCache = new Map<string, { result: OffSearchResult; expiresAt: number }>();
const categorySearchCache = new Map<string, { result: OffSearchResult; expiresAt: number }>();
const inFlightSearches = new Map<string, Promise<OffSearchResult>>();
const inFlightCategorySearches = new Map<string, Promise<OffSearchResult>>();
let searchRequestQueue: Promise<void> = Promise.resolve();
let lastSearchRequestAt = 0;

function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, ' ');
}

function normalizeCategoryTag(tag: string): string {
  return tag.toLowerCase().replace(/^en:/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function getCachedSearchResult(query: string): OffSearchResult | null {
  const cacheKey = normalize(query);
  const cached = searchCache.get(cacheKey);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    searchCache.delete(cacheKey);
    return null;
  }

  searchCache.delete(cacheKey);
  searchCache.set(cacheKey, cached);
  return cached.result;
}

export function createSearchRequestGuard() {
  let latestRequest = 0;
  return {
    begin: () => ++latestRequest,
    invalidate: () => { latestRequest += 1; },
    isCurrent: (request: number) => request === latestRequest,
  };
}

export function getUniqueExactProductMatch(query: string, result: OffSearchResult): OffProduct | null {
  if (result.status !== 'found' || result.count !== 1 || result.products.length !== 1) return null;
  return normalize(result.products[0].name) === normalize(query) ? result.products[0] : null;
}

// Loose normalization also removes hyphens so "coca-cola" matches "coca cola"
function normalizeLoose(s: string): string {
  return normalize(s).replace(/-/g, '');
}

function scoreRelevance(
  product: OffProduct,
  normQuery: string,
  looseQuery: string,
  matchesBrandTag: boolean,
): number {
  const name = normalize(product.name);
  const brand = normalize(product.brand);
  const looseName = normalizeLoose(product.name);
  const looseBrand = normalizeLoose(product.brand);

  // Tier 1: exact product name match
  if (name === normQuery || looseName === looseQuery) return 100;

  // Tier 2: product name starts with the query (e.g. "Oreo Original" for "oreo")
  if (name.startsWith(normQuery) || looseName.startsWith(looseQuery)) return 90;

  // Tier 3: product name contains the complete search phrase
  if (name.includes(normQuery) || looseName.includes(looseQuery)) return 80;

  // Tier 4: brand name exact or starts-with match
  if (brand === normQuery || looseBrand === looseQuery) return 75;
  if (brand.startsWith(normQuery) || looseBrand.startsWith(looseQuery)) return 72;

  // Tier 5: brand name contains the search phrase
  if (brand.includes(normQuery) || looseBrand.includes(looseQuery)) return 65;

  // Tier 6: product name contains query as a whole word
  const nameWords = name.split(/\s+/);
  if (nameWords.includes(normQuery)) return 55;

  // Tier 7: brand contains query as a whole word
  const brandWords = brand.split(/\s+/);
  if (brandWords.includes(normQuery)) return 45;

  // An exact brands_tags filter is itself evidence of a brand match, even
  // when the product's display name and brands fields omit the search term.
  return matchesBrandTag ? 70 : 0;
}

export function searchProducts(query: string): Promise<OffSearchResult> {
  const q = query.trim().replace(/\s+/g, ' ');
  if (!q) {
    return Promise.resolve({ products: [], count: 0, status: 'not_found', message: 'Please enter a search term.' });
  }

  const cacheKey = normalize(q);
  const cached = getCachedSearchResult(q);
  if (cached) return Promise.resolve(cached);

  const inFlight = inFlightSearches.get(cacheKey);
  if (inFlight) return inFlight;

  const request = searchProductsUncached(q).then((result) => {
    if (result.status === 'found' || result.status === 'not_found') {
      searchCache.set(cacheKey, { result, expiresAt: Date.now() + SEARCH_CACHE_TTL_MS });
      pruneExpiredSearchCache();
      if (searchCache.size > SEARCH_CACHE_MAX_ENTRIES) {
        const oldestKey = searchCache.keys().next().value;
        if (oldestKey) searchCache.delete(oldestKey);
      }
    }
    return result;
  }).finally(() => {
    inFlightSearches.delete(cacheKey);
  });
  inFlightSearches.set(cacheKey, request);
  return request;
}

export function searchCategoryProducts(categoryTag: string): Promise<OffSearchResult> {
  const tag = normalizeCategoryTag(categoryTag);
  if (!tag) {
    return Promise.resolve({
      products: [],
      count: 0,
      status: 'error',
      message: 'A valid Open Food Facts category is required.',
    });
  }

  const cached = categorySearchCache.get(tag);
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.result);
  if (cached) categorySearchCache.delete(tag);

  const inFlight = inFlightCategorySearches.get(tag);
  if (inFlight) return inFlight;

  const params = new URLSearchParams({
    categories_tags_en: tag,
    page: '1',
    page_size: '40',
    fields: SEARCH_FIELDS,
  });
  const url = `https://world.openfoodfacts.org/api/v2/search?${params.toString()}`;
  const request = queueSearchRequest(url).then(async (response): Promise<OffSearchResult> => {
    if (!response.ok) {
      const isUnavailable = response.status === 408 || response.status === 425 ||
        response.status === 429 || response.status >= 500;
      return {
        products: [],
        count: 0,
        status: isUnavailable ? 'unavailable' : 'error',
        message: isUnavailable
          ? 'Open Food Facts category search is temporarily unavailable. Please try again later.'
          : `Open Food Facts returned an error (HTTP ${response.status}). Please try again.`,
      };
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return {
        products: [],
        count: 0,
        status: 'error',
        message: 'Open Food Facts returned an invalid category search response.',
      };
    }

    if (!data || typeof data !== 'object' || !Array.isArray((data as Record<string, unknown>).products)) {
      return {
        products: [],
        count: 0,
        status: 'error',
        message: 'Open Food Facts returned an invalid category search response.',
      };
    }

    const products = ((data as { products: unknown[] }).products)
      .filter((product): product is Record<string, unknown> => typeof product === 'object' && product !== null)
      .map((product) => parseProduct(product, ''))
      .filter((product) => product.categoriesTags?.some((candidateTag) => normalizeCategoryTag(candidateTag) === tag));
    const result: OffSearchResult = {
      products,
      count: products.length,
      status: products.length > 0 ? 'found' : 'not_found',
    };
    categorySearchCache.set(tag, { result, expiresAt: Date.now() + 5 * 60_000 });
    return result;
  }).catch((error: unknown): OffSearchResult => ({
    products: [],
    count: 0,
    status: 'unavailable',
    message: error instanceof Error
      ? `Open Food Facts category search failed: ${error.message}`
      : 'Open Food Facts category search is temporarily unavailable. Please try again later.',
  })).finally(() => {
    inFlightCategorySearches.delete(tag);
  });
  inFlightCategorySearches.set(tag, request);
  return request;
}

async function searchProductsUncached(q: string): Promise<OffSearchResult> {
  // If the query is all digits, treat it as a barcode lookup
  if (/^\d{6,14}$/.test(q)) {
    const barcodeResult = await lookupBarcode(q);
    if (barcodeResult.status === 'found' && barcodeResult.product) {
      return { products: [barcodeResult.product], count: 1, status: 'found' };
    }
    if (barcodeResult.status === 'error') {
      const isUnavailable = /HTTP (408|425|429|5\d\d)|Could not reach Open Food Facts/i.test(barcodeResult.message || '');
      return {
        products: [],
        count: 0,
        status: isUnavailable ? 'unavailable' : 'error',
        message: isUnavailable
          ? 'Open Food Facts is temporarily unavailable. Please try again in a moment.'
          : barcodeResult.message || 'Open Food Facts lookup failed. Please try again.',
      };
    }
  }

  const normQuery = normalize(q);
  const looseQuery = normalizeLoose(q);
  const searchResult = await fetchSearchProducts({
    search_terms: q,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '30',
    fields: SEARCH_FIELDS,
  });
  const scoredByBarcode = new Map<string, { product: OffProduct; score: number }>();
  searchResult.products.forEach((product) => {
    if (!product.barcode) return;
    const score = scoreRelevance(product, normQuery, looseQuery, false);
    if (score <= 0) return;
    const existing = scoredByBarcode.get(product.barcode);
    if (!existing || score > existing.score) {
      scoredByBarcode.set(product.barcode, { product, score });
    }
  });
  const scored = [...scoredByBarcode.values()]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aScan = a.product.scans ?? 0;
      const bScan = b.product.scans ?? 0;
      return bScan - aScan;
    })
    .map((entry) => entry.product);

  if (scored.length === 0) {
    if (searchResult.failure) {
      return {
        products: [],
        count: 0,
        status: searchResult.failure.status,
        message: searchResult.failure.message,
      };
    }
    return { products: [], count: 0, status: 'not_found', message: 'No relevant products found.' };
  }

  return { products: scored.slice(0, 12), count: scored.length, status: 'found' };
}

async function fetchSearchProducts(params: Record<string, string>): Promise<SearchFetchResult> {
  const searchParams = new URLSearchParams(params);
  const url = `https://world.openfoodfacts.org/cgi/search.pl?${searchParams.toString()}`;

  for (let retry = 0; ; retry += 1) {
    let res: Response;
    try {
      res = await queueSearchRequest(url);
    } catch {
      if (retry < MAX_SEARCH_RETRIES) {
        await waitBeforeSearchRetry(retry);
        continue;
      }
      return {
        products: [],
        failure: {
          status: 'unavailable',
          message: 'Open Food Facts is temporarily unavailable. Please try again in a moment.',
        },
      };
    }

    if (res.status === 429 || res.status >= 500) {
      if (retry < MAX_SEARCH_RETRIES) {
        await waitBeforeSearchRetry(retry, res.headers.get('Retry-After'));
        continue;
      }
      return {
        products: [],
        failure: {
          status: 'unavailable',
          message: 'Open Food Facts is temporarily unavailable. Please try again in a moment.',
        },
      };
    }

    if (!res.ok) {
      return {
        products: [],
        failure: {
          status: 'error',
          message: `Open Food Facts returned an error (HTTP ${res.status}). Please try again.`,
        },
      };
    }

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      return {
        products: [],
        failure: { status: 'error', message: 'Open Food Facts returned an invalid response. Please try again.' },
      };
    }

    if (!data || typeof data !== 'object' || !Array.isArray((data as Record<string, unknown>).products)) {
      return {
        products: [],
        failure: { status: 'error', message: 'Open Food Facts returned an invalid search response. Please try again.' },
      };
    }

    return {
      products: ((data as { products: unknown[] }).products)
        .filter((product): product is Record<string, unknown> => typeof product === 'object' && product !== null)
        .map((product) => parseProduct(product, ''))
        .filter((product) => product.name !== 'Unknown Product'),
    };
  }
}

async function waitBeforeSearchRetry(retry: number, retryAfter: string | null = null): Promise<void> {
  const exponentialDelay = SEARCH_RETRY_BASE_DELAY_MS * (2 ** retry);
  const jitter = Math.floor(Math.random() * SEARCH_RETRY_JITTER_MS);
  const retryAfterDelay = getRetryAfterDelay(retryAfter);
  const delay = Math.max(exponentialDelay + jitter, retryAfterDelay ?? 0);
  await new Promise((resolve) => setTimeout(resolve, delay));
}

function getRetryAfterDelay(retryAfter: string | null): number | null {
  if (!retryAfter) return null;

  const seconds = Number(retryAfter);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1_000;

  const retryAt = Date.parse(retryAfter);
  return Number.isNaN(retryAt) ? null : Math.max(0, retryAt - Date.now());
}

function queueSearchRequest(url: string): Promise<Response> {
  const request = searchRequestQueue.then(async () => {
    const waitMs = Math.max(0, SEARCH_REQUEST_INTERVAL_MS - (Date.now() - lastSearchRequestAt));
    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
    lastSearchRequestAt = Date.now();
    return fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(SEARCH_REQUEST_TIMEOUT_MS),
    });
  });
  searchRequestQueue = request.then(() => undefined, () => undefined);
  return request;
}

function pruneExpiredSearchCache(): void {
  const now = Date.now();
  for (const [key, entry] of searchCache) {
    if (entry.expiresAt <= now) searchCache.delete(key);
  }
}

function parseProduct(p: Record<string, unknown>, fallbackCode: string): OffProduct {
  const nutriments = (p.nutriments || {}) as Record<string, unknown>;
  const nutritionBasis = safeStr(p.nutrition_data_per).toLowerCase() === '100ml' ? '100ml' : '100g';
  const nutrientValue = (name: string): number | null =>
    safeNum(nutriments[`${name}_${nutritionBasis}`]) ??
    (nutritionBasis === '100g' ? safeNum(nutriments[name]) : null);
  const servingNutrientValue = (name: string): number | null =>
    safeNum(nutriments[`${name}_serving`]);
  const caffeineUnit = safeStr(nutriments.caffeine_unit).toLowerCase();
  const caffeineInMilligrams = (value: number | null): number | null => {
    if (value === null) return null;
    if (caffeineUnit === 'mg') return value;
    if (caffeineUnit === 'g') return value * 1000;
    if (caffeineUnit === 'µg' || caffeineUnit === 'ug' || caffeineUnit === 'mcg') return value / 1000;
    return null;
  };
  const name = safeStr(p.product_name_en) || safeStr(p.product_name) || 'Unknown Product';
  const brand = safeStr(p.brands) || 'Unknown Brand';
  const category = safeStr(p.categories) || 'Uncategorized';
  const ingredients = safeStr(p.ingredients_text_en) || safeStr(p.ingredients_text) || '';
  const allergens = splitList(p.allergens);
  const allergensTags = ((p.allergens_tags as string[]) || []).map((t: string) => t.replace(/^en:/, ''));
  const labels = splitList(p.labels);
  const labelsTags = ((p.labels_tags as string[]) || []).map((t: string) => t.replace(/^en:/, ''));
  const categoriesTagsRaw = Array.isArray(p.categories_tags_en)
    ? p.categories_tags_en
    : Array.isArray(p.categories_tags)
      ? p.categories_tags
      : [];
  const categoriesTags = categoriesTagsRaw
    .filter((tag): tag is string => typeof tag === 'string')
    .map((tag) => tag.replace(/^en:/, '').trim())
    .filter(Boolean);
  const allAllergens = [...new Set([...allergens, ...allergensTags])].filter((a) => a);
  const allLabels = [...new Set([...labels, ...labelsTags])].filter((l) => l);

  const energyKcal = nutrientValue('energy-kcal');
  const energyKj = nutrientValue('energy');
  const code = safeStr(p.code) || fallbackCode;
  const lastModifiedSeconds = safeNum(p.last_modified_t);
  const imageUrls = [
    p.image_url,
    p.image_front_url,
    p.image_front_small_url,
    p.image_small_url,
    p.image_front_thumb_url,
    p.image_thumb_url,
  ]
    .map(safeImageUrl)
    .filter((url): url is string => url !== null)
    .filter((url, index, urls) => urls.indexOf(url) === index);
  const lastModifiedAt = lastModifiedSeconds !== null && lastModifiedSeconds > 0
    ? new Date(lastModifiedSeconds * 1000).toISOString()
    : null;

  return {
    barcode: code,
    name,
    brand,
    category,
    categoriesTags,
    nutritionBasis,
    lastModifiedAt,
    imageUrls,
    imageUrl: imageUrls[0] ?? null,
    imageSmallUrl: safeImageUrl(p.image_front_small_url) ??
      safeImageUrl(p.image_small_url) ??
      safeImageUrl(p.image_front_thumb_url) ??
      safeImageUrl(p.image_thumb_url),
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
      fat: nutrientValue('fat'),
      saturatedFat: nutrientValue('saturated-fat'),
      transFat: nutrientValue('trans-fat'),
      carbohydrates: nutrientValue('carbohydrates'),
      sugars: nutrientValue('sugars'),
      addedSugars: nutrientValue('added-sugars'),
      protein: nutrientValue('proteins'),
      salt: nutrientValue('salt'),
      sodium: nutrientValue('sodium'),
      fiber: nutrientValue('fiber'),
      caffeineMg: caffeineInMilligrams(nutrientValue('caffeine')),
    },
    nutritionPerServing: {
      energyKcal: servingNutrientValue('energy-kcal'),
      energyKj: servingNutrientValue('energy-kj'),
      fat: servingNutrientValue('fat'),
      saturatedFat: servingNutrientValue('saturated-fat'),
      transFat: servingNutrientValue('trans-fat'),
      carbohydrates: servingNutrientValue('carbohydrates'),
      sugars: servingNutrientValue('sugars'),
      addedSugars: servingNutrientValue('added-sugars'),
      protein: servingNutrientValue('proteins'),
      salt: servingNutrientValue('salt'),
      sodium: servingNutrientValue('sodium'),
      fiber: servingNutrientValue('fiber'),
      caffeineMg: caffeineInMilligrams(servingNutrientValue('caffeine')),
    },
    sourceUrl: safeStr(p.link) || safeStr(p.url) || `https://world.openfoodfacts.org/product/${code}`,
    scans: safeNum(p.unique_scans_n) ?? 0,
  };
}

export function parseOpenFoodFactsProduct(product: Record<string, unknown>): OffProduct {
  return parseProduct(product, '');
}

export async function lookupBarcode(barcode: string, signal?: AbortSignal): Promise<OffLookupResult> {
  const clean = barcode.trim().replace(/\s/g, '');
  if (!clean) {
    return { product: null, status: 'error', message: 'Please enter a barcode number.' };
  }

  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json?fields=${encodeURIComponent(SEARCH_FIELDS)}`;

  try {
    const res = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'IngrelytIQ/1.0 (web app)' },
      ...(signal ? { signal } : {}),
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
