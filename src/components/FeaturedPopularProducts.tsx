'use client';

import React, { useEffect, useState } from 'react';
import ProductPreview from './ProductPreview';
import { AlertCircleIcon, LoaderIcon } from './Icons';
import { FEATURED_BRANDS, FeaturedProduct } from '@/lib/featured-products';
import type { OffProduct } from '@/lib/open-food-facts';

type FeaturedState =
  | { status: 'loading' }
  | {
      status: 'ready';
      products: FeaturedProduct[];
      temporarilyUnavailableIds: string[];
      unverifiedProductIds: string[];
    }
  | { status: 'unavailable' };

export default function FeaturedPopularProducts({
  onSelectAlternative,
}: {
  onSelectAlternative: (product: OffProduct) => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<FeaturedState>({ status: 'loading' });
  const [failedImages, setFailedImages] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;

    fetch('/api/featured-products')
      .then(async (response) => {
        if (!response.ok) throw new Error('Featured product service unavailable');
        const data = await response.json() as {
          products?: FeaturedProduct[];
          temporarilyUnavailableIds?: string[];
          unverifiedProductIds?: string[];
        };
        if (!Array.isArray(data.products)) throw new Error('Featured product response is invalid');
        return {
          products: data.products,
          temporarilyUnavailableIds: data.temporarilyUnavailableIds ?? [],
          unverifiedProductIds: data.unverifiedProductIds ?? [],
        };
      })
      .then((responseData) => {
        if (active) setState({ status: 'ready', ...responseData });
      })
      .catch(() => {
        if (active) setState({ status: 'unavailable' });
      });

    return () => { active = false; };
  }, [attempt]);

  const retry = () => {
    setState({ status: 'loading' });
    setFailedImages(new Set());
    setAttempt((value) => value + 1);
  };

  return (
    <section id="featured-products" className="border-b border-slate-200 bg-slate-50/80 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-700">FoodIQ product transparency</p>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Product Analysis Showcase</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              Four popular products, with available label and nutrition details reported by Open Food Facts.
            </p>
          </div>
          {state.status === 'unavailable' && (
            <button
              type="button"
              onClick={retry}
              className="self-start rounded-lg border border-emerald-700 px-3 py-2 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 sm:self-auto"
            >
              Retry product records
            </button>
          )}
        </div>

        <div className="space-y-8 md:space-y-12">
          {FEATURED_BRANDS.map((brand, index) => {
            const product = state.status === 'ready'
              ? state.products.find((item) => item.id === brand.id)?.product ?? null
              : null;
            const imageUrl = product?.imageUrl && !failedImages.has(brand.id) ? product.imageUrl : null;
            const temporarilyUnavailable = state.status === 'unavailable' ||
              (state.status === 'ready' && state.temporarilyUnavailableIds.includes(brand.id));
            const unverifiedProduct = state.status === 'ready' &&
              state.unverifiedProductIds.includes(brand.id);

            return (
              <article
                key={brand.id}
                id={index === 0 ? 'product-preview' : `featured-${brand.id}`}
                aria-labelledby={`featured-heading-${brand.id}`}
                className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="grid items-stretch lg:grid-cols-[minmax(250px,0.8fr)_minmax(0,1.7fr)]">
                  <div className="flex min-h-[24rem] flex-col bg-gradient-to-br from-emerald-50 via-white to-slate-100 p-6 sm:min-h-[30rem] sm:p-8">
                    <div className="mb-5">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                        Product {String(index + 1).padStart(2, '0')} / 04
                      </p>
                      <h3 id={`featured-heading-${brand.id}`} className="mt-2 text-xl font-extrabold leading-tight text-slate-900">
                        {brand.name}
                      </h3>
                    </div>
                    <div className="flex flex-1 items-center justify-center">
                      {imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl}
                          alt={`${brand.name} product pack`}
                          className="max-h-[25rem] w-full object-contain drop-shadow-xl"
                          onError={() => setFailedImages((current) => new Set(current).add(brand.id))}
                        />
                      ) : (
                        <div role="status" className="flex max-w-xs flex-col items-center gap-3 text-center">
                          {state.status === 'loading' ? (
                            <>
                              <LoaderIcon className="h-7 w-7 animate-spin text-emerald-700" />
                              <span className="text-sm font-semibold text-slate-600">Loading matching Open Food Facts record…</span>
                            </>
                          ) : (
                            <>
                              <AlertCircleIcon className="h-8 w-8 text-amber-600" />
                              <span className="text-sm font-semibold text-slate-700">
                                {temporarilyUnavailable
                                  ? 'Open Food Facts is temporarily unavailable.'
                                  : product
                                    ? 'The matching Open Food Facts record’s pack image could not be loaded.'
                                    : unverifiedProduct
                                      ? 'The Open Food Facts record did not match the requested product variant.'
                                      : 'No matching Open Food Facts record or pack image is available.'}
                              </span>
                              <span className="text-xs text-slate-500">No substitute product or image is shown.</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 p-4 sm:p-6 lg:p-7">
                    {product ? (
                      <ProductPreview
                        id={`featured-analysis-${brand.id}`}
                        product={product}
                        onSelectAlternative={onSelectAlternative}
                        showcase
                      />
                    ) : state.status !== 'ready' ? (
                      <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/70 p-6 text-center">
                        <p className="max-w-md text-sm text-slate-600">
                          {state.status === 'loading'
                            ? 'Loading the product analysis…'
                            : temporarilyUnavailable
                              ? 'The Open Food Facts request failed. No cached product record has been replaced with an error response.'
                              : 'Product analysis is unavailable until a matching Open Food Facts record is found.'}
                        </p>
                      </div>
                    ) : (
                      <div role="status" className="flex min-h-64 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/60 p-6 text-center">
                        <p className="max-w-md text-sm text-amber-900">
                          No matching Open Food Facts product record is available. FoodIQ will not substitute another product or invent analysis.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
