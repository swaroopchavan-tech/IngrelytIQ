import React from 'react';
import { CheckCircleIcon, ShieldCheckIcon, SparklesIcon } from './Icons';

const freeFeatures = [
  { title: 'Product search', description: 'Find packaged food products.', status: 'available' },
  { title: 'Barcode scanning', description: 'Scan supported product barcodes.', status: 'available' },
  { title: 'Basic ingredient explanations', description: 'See ingredients and label details.', status: 'available' },
  { title: 'Nutrition facts', description: 'View available nutrition information.', status: 'available' },
  { title: 'Essential allergen information', description: 'See declared allergen details.', status: 'available' },
  { title: 'Basic health insights', description: 'Understand evidence-informed, label-based nutrition signals.', status: 'available' },
  { title: 'Compare 2 products', description: 'Review two products side by side.', status: 'available' },
  { title: 'Basic product alternatives', description: 'Compare same-category products when enough nutrition data is reported.', status: 'available' },
  { title: 'Source transparency', description: 'See when product data comes from Open Food Facts.', status: 'available' },
];

const plusFeatures = [
  {
    title: 'Advanced ingredient intelligence',
    description: 'Scientific explanations, additive analysis, permitted limits where available, evidence-backed concerns, and exposure context.',
  },
  {
    title: 'Advanced nutrition analysis',
    description: 'Deeper nutrient breakdowns and comparisons, without unsupported health predictions.',
  },
  {
    title: 'Advanced product intelligence',
    description: 'Detailed reports on why a product may be a better or worse choice, with evidence and data sources.',
  },
  {
    title: 'Unlimited comparisons',
    description: 'Compare multiple products in detailed tables that highlight meaningful differences.',
  },
  {
    title: 'Personal food library',
    description: 'Save products, scan and search history, and comparison lists.',
  },
  {
    title: 'Advanced alternatives',
    description: 'More recommendations, why they differ, and reported product data only; missing values stay unknown.',
  },
  {
    title: 'Personalized preferences',
    description: 'Ingredient, allergen, and dietary filters—not medical diagnosis or care.',
  },
  {
    title: 'Downloadable reports',
    description: 'Keep a detailed product report for later.',
  },
  {
    title: 'Ad-free experience',
    description: 'Product analysis will remain independent of advertiser influence.',
  },
];

export default function FreemiumRoadmap() {
  return (
    <section id="freemium-roadmap" className="border-b border-slate-200 bg-gradient-to-b from-slate-50 via-white to-teal-50/30 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-14">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-800 shadow-sm">
            <SparklesIcon className="h-4 w-4 text-teal-600" />
            IngrelytIQ plans
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Clear food insights, with safety for everyone.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Start with the essentials for free. IngrelytIQ Plus is planned for deeper product intelligence, while core safety information stays open to all.
          </p>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
          <article className="flex h-full flex-col rounded-3xl border border-emerald-200 bg-white p-6 shadow-lg shadow-slate-900/[0.04] sm:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="mb-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  Available now
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">IngrelytIQ Free</h3>
                <p className="mt-1 text-sm text-slate-600">Everyday product and label transparency.</p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-extrabold tracking-tight text-emerald-700">₹0</div>
                <div className="text-xs font-medium text-slate-500">Free forever</div>
              </div>
            </div>

            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <ShieldCheckIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-700" />
              <p className="text-sm leading-5 text-emerald-950">
                <strong>Safety is never a premium feature.</strong> Essential allergen and basic nutrition information stays free.
              </p>
            </div>

            <ul className="grid flex-1 grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              {freeFeatures.map((feature) => (
                <li key={feature.title} className="flex items-start gap-2.5">
                  <CheckCircleIcon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${feature.status === 'available' ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-slate-800">
                      {feature.title}
                      {feature.status === 'coming' && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                          Coming soon
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-slate-500">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <a
              href="#product-preview"
              className="mt-8 block rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-center text-sm font-bold text-emerald-900 transition-colors hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Explore IngrelytIQ Free
            </a>
          </article>

          <article className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-teal-200 bg-white p-6 shadow-xl shadow-teal-950/[0.07] transition-shadow duration-300 hover:shadow-2xl hover:shadow-teal-950/[0.1] sm:p-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-emerald-400" />
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                  <SparklesIcon className="h-3.5 w-3.5" />
                  Coming soon
                </span>
                <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">IngrelytIQ Plus</h3>
                <p className="mt-1 text-sm text-slate-600">More context for confident comparisons.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right">
                <div className="text-sm font-bold text-slate-800">Pricing to be announced</div>
                <div className="mt-0.5 text-xs text-slate-500">Not available yet</div>
              </div>
            </div>

            <p className="mb-5 text-sm leading-6 text-slate-600">
              Planned features are shown for transparency and are not available today.
            </p>

            <ul className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
              {plusFeatures.map((feature) => (
                <li key={feature.title} className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 transition-colors hover:border-teal-100 hover:bg-teal-50/50">
                  <div className="mb-2 flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                      <SparklesIcon className="h-3 w-3" />
                    </span>
                    <h4 className="text-sm font-bold leading-5 text-slate-900">{feature.title}</h4>
                  </div>
                  <p className="pl-7 text-xs leading-5 text-slate-600">{feature.description}</p>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl bg-slate-900 px-4 py-3.5 text-center text-sm font-bold text-white">
              IngrelytIQ Plus · Coming soon
            </div>
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">
              Independent product analysis. Advertisers will not influence recommendations.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
