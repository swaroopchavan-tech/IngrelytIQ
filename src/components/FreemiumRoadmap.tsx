import React from 'react';
import { CheckCircleIcon, ShieldCheckIcon, SparklesIcon, AlertCircleIcon } from './Icons';

export default function FreemiumRoadmap() {
  const freeV1Features = [
    { title: 'Basic Product Search', desc: 'Instant search across Indian packaged foods and brands.' },
    { title: 'Barcode Scanning', desc: 'Scan any standard GS1 India (890 series) EAN-13 barcode.' },
    { title: 'Basic Ingredient Information', desc: 'Official ingredient order by weight as mandated by FSSAI.' },
    { title: 'Basic Nutrition Facts', desc: 'Standard FSSAI nutrition panel (Calories, Sugars, Fats, Sodium).' },
    { title: 'Declared Allergen Safety', desc: 'Immediate allergen alerts (Wheat, Soy, Peanut, Milk) — Always 100% Free.' },
    { title: '2-Product Comparison', desc: 'Compare two grocery items side-by-side to make informed swaps.' },
  ];

  const futurePremiumFeatures = [
    { title: 'Advanced Ingredient Explanations', desc: 'Deep forensic breakdown of emulsifiers, stabilizers, and chemical E-numbers.' },
    { title: 'Detailed Nutrition Analysis', desc: 'Micronutrient bioavailability, glycemic load projections, and metabolic impact.' },
    { title: 'Unlimited Comparisons', desc: 'Compare 3 or more products simultaneously in an expanded matrix.' },
    { title: 'Scan History & Saved Products', desc: 'Personal pantry lists and past barcode lookup logs across devices.' },
    { title: 'Advanced Product Alternatives', desc: 'AI-recommended healthier, cleaner alternatives available in Indian supermarkets.' },
    { title: 'Additional Dietary Insights', desc: 'Customizable sensitivity filters for diabetics, hypertension, and celiac diets.' },
  ];

  return (
    <section id="freemium-roadmap" className="py-16 md:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>NutriScan Freemium Model</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Transparent by Design. Free Forever for Safety.
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            We believe essential food safety, FSSAI verification, and allergen warnings belong to every Indian consumer. Advanced personal intelligence will be available in our future premium tier.
          </p>
        </div>

        {/* 2-Tier Comparison Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* TIER 1: FREE VERSION — V1 (ACTIVE NOW) */}
          <div className="rounded-3xl border-2 border-emerald-600/80 bg-white p-8 flex flex-col justify-between shadow-xl shadow-emerald-700/5 relative">
            <div className="absolute -top-3.5 left-8 px-3.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider">
              Active Now • Free V1
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-black text-slate-900">NutriScan Free</h3>
                  <p className="text-xs text-slate-500 font-medium">Core public health &amp; label transparency</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-extrabold text-emerald-700">₹0</span>
                  <span className="text-xs text-slate-400 block">Forever Free</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 mb-6 flex items-start gap-2">
                <ShieldCheckIcon className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Public Safety Guarantee:</strong> Essential allergen warnings and basic nutritional facts will never be locked behind a paywall.
                </span>
              </div>

              <div className="space-y-4">
                {freeV1Features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0 mt-0.5">
                      <CheckCircleIcon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{feat.title}</div>
                      <div className="text-xs text-slate-500">{feat.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <a
                href="#product-preview"
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-center text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 block transition-all active:scale-98"
              >
                Start Using Free V1 Features
              </a>
            </div>
          </div>

          {/* TIER 2: FUTURE PREMIUM VERSION (ROADMAP) */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900 text-white p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="absolute -top-3.5 left-8 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-teal-400 text-slate-950 text-xs font-bold uppercase tracking-wider">
              Future Roadmap
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-black text-white">NutriScan Plus</h3>
                  <p className="text-xs text-slate-400 font-medium">Advanced personal dietary intelligence</p>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase font-mono px-2 py-1 rounded bg-white/10 text-teal-300 font-bold">
                    In Development
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 mb-6 flex items-start gap-2">
                <AlertCircleIcon className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Coming in Phase 2:</strong> Premium tier will unlock personalized dietary profiling, AI recommendations, and unlimited cross-product comparisons.
                </span>
              </div>

              <div className="space-y-4">
                {futurePremiumFeatures.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-teal-400/20 text-teal-300 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">
                      ✦
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-100">{feat.title}</div>
                      <div className="text-xs text-slate-400">{feat.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
              <button
                type="button"
                disabled
                className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-center text-slate-400 bg-slate-800/80 border border-slate-700/60 cursor-not-allowed block"
              >
                NutriScan Plus • Coming Soon (No Signup Required)
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
