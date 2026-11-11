'use client';

import React from 'react';
import { Product } from '@/types/product';
import { ShieldCheckIcon, ChevronRightIcon } from './Icons';
import ProductResultCard from './ProductResultCard';
import { productToResultView } from '@/lib/result-view';

interface ProductPreviewProps {
  product: Product;
}

export default function ProductPreview({ product }: ProductPreviewProps) {
  return (
    <section id="product-preview" className="py-12 md:py-20 bg-slate-50/80 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-1">
              <ShieldCheckIcon className="w-4 h-4 text-emerald-600" />
              <span>Independent FSSAI Label Audit</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Live Product Transparency Breakdown
            </h2>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Factual ingredient listings and laboratory-verified nutritional panels as disclosed on Indian market packaging.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-2xs self-start md:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Official Label Analysis Active</span>
          </div>
        </div>

        <ProductResultCard
          view={productToResultView(product)}
          footer={
            <div className="mx-6 mb-6 sm:mx-8 sm:mb-8 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-900/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono uppercase tracking-wider font-bold">
                    Future Roadmap
                  </span>
                  <span className="text-xs font-bold text-slate-200">FoodIQ Plus (In Development)</span>
                </div>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Advanced features like chemical additive forensics, micronutrient bioavailability, automated healthier swaps, scan history, and unlimited multi-product comparisons are planned for FoodIQ Plus.
                </p>
              </div>
              <a
                href="#freemium-roadmap"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-emerald-200 border border-white/10 whitespace-nowrap transition-colors self-start md:self-auto"
              >
                <span>View Free V1 vs. Roadmap</span>
                <ChevronRightIcon className="w-3.5 h-3.5" />
              </a>
            </div>
          }
        />
      </div>
    </section>
  );
}
