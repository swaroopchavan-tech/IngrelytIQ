'use client';

import React, { useState } from 'react';
import { AlertCircleIcon, ArrowRightIcon, LoaderIcon } from './Icons';
import { FEATURED_BRANDS, type FeaturedProductPresentation } from '@/lib/featured-products';

interface FeaturedPopularProductsProps {
  onSelectProduct: (product: FeaturedProductPresentation) => void;
}

interface FeaturedProductDetailStatusProps {
  product: FeaturedProductPresentation;
  status: 'loading' | 'error' | 'not_found';
  message: string | null;
  onRetry: () => void;
}

export function FeaturedProductDetailStatus({
  product,
  status,
  message,
  onRetry,
}: FeaturedProductDetailStatusProps) {
  return (
    <section id="product-preview" className="border-b border-slate-200/80 bg-slate-50/80 py-12 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-emerald-50/50 p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Product Analysis</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {product.productName}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{product.name} · {product.variant}</p>
          </div>
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex h-48 w-full shrink-0 items-center justify-center rounded-2xl bg-white p-3 sm:h-56 sm:w-48">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.imageUrl} alt={`${product.productName} packaging`} className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0 flex-1">
              {status === 'loading' ? (
                <div role="status" className="flex items-center gap-3 text-emerald-800">
                  <LoaderIcon className="h-5 w-5" />
                  <p className="font-semibold">Looking up the verified product record…</p>
                </div>
              ) : (
                <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <div className="flex items-start gap-3">
                    <AlertCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                    <div>
                      <h3 className="font-bold text-amber-950">
                        {status === 'not_found' ? 'Product record not found' : 'Product details are temporarily unavailable'}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-amber-900">
                        {message ?? 'Open Food Facts could not provide this product record. Ingredients, nutrition, health intelligence, and alternatives are not available; no values are estimated.'}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-amber-900">
                        No ingredient, nutrition, or health information is inferred while the product record is unavailable.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-950 transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                  >
                    Retry product lookup <ArrowRightIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
              <dl className="mt-5 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <div><dt className="inline font-semibold text-slate-800">Barcode: </dt><dd className="inline font-mono">{product.barcode}</dd></div>
                <div>
                  <dt className="inline font-semibold text-slate-800">Source: </dt>
                  <dd className="inline">{status === 'loading' ? 'Open Food Facts lookup in progress' : 'Open Food Facts record not verified'}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function FeaturedPopularProducts({ onSelectProduct }: FeaturedPopularProductsProps) {
  const [failedImages, setFailedImages] = useState<string[]>([]);

  return (
    <section id="featured-products" className="border-b border-slate-200 bg-slate-50/80 py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-700">Popular packaged products</p>
            <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Featured Products</h2>
            <p className="mt-1 text-sm text-slate-600">Verified packaging images are shown now; product details load from Open Food Facts when selected.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_BRANDS.map((product) => {
            const imageFailed = failedImages.includes(product.id);

            return (
              <article key={product.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
                  aria-label={`Analyze ${product.productName}, ${product.variant}`}
                >
                  <div className="flex aspect-[4/3] items-center justify-center bg-white p-5">
                    {imageFailed ? (
                      <span className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-lime-50 px-4 text-center text-sm font-medium text-slate-500">
                        Product image unavailable
                      </span>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.imageUrl}
                        alt={`${product.productName} packaging`}
                        className="h-full w-full object-contain"
                        loading="eager"
                        decoding="async"
                        onError={() => setFailedImages((failed) =>
                          failed.includes(product.id) ? failed : [...failed, product.id],
                        )}
                      />
                    )}
                  </div>
                  <div className="border-t border-slate-100 p-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{product.name}</p>
                    <h3 className="mt-1 min-h-12 text-base font-extrabold leading-snug text-slate-900">{product.productName}</h3>
                    <p className="mt-2 min-h-10 text-sm text-slate-600">{product.variant}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-emerald-800">
                      Explore analysis <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}