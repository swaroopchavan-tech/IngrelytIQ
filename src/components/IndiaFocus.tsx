import React from 'react';
import { LeafIcon, ShieldCheckIcon } from './Icons';

export default function IndiaFocus() {
  const challenges = [
    {
      title: 'The Palm Oil Takeover',
      stat: '~70%+',
      statLabel: 'of Indian packaged snacks & biscuits rely on fractionated palm oil',
      desc: 'Palm oil is high in palmitic saturated fats (~45-50%). Food corporations favor it due to cheap import tariffs and long shelf stability, replacing traditional Indian cold-pressed mustard, peanut, or coconut oils.',
      action: 'IngrelytIQ automatically alerts you whenever palm oil, palm olein, or hydrogenated vegetable fats are detected.',
      badge: 'Fat Quality Audit',
      color: 'border-amber-200 bg-amber-50/40 text-amber-950',
    },
    {
      title: 'The "Atta / Whole Wheat" Illusion',
      stat: '35-60%',
      statLabel: 'Maida (refined flour) commonly found in biscuits advertised as "Atta"',
      desc: 'Brands aggressively market "Whole Wheat Goodness" on the front panel. Under FSSAI guidelines, ingredients must be ordered by weight — yet consumers frequently find Maida (Refined Wheat Flour) listed as ingredient number one.',
      action: 'IngrelytIQ extracts the exact ingredient order and percentage disclosures so you know the real grain ratio.',
      badge: 'Grain Authenticity',
      color: 'border-emerald-200 bg-emerald-50/40 text-emerald-950',
    },
    {
      title: 'Hidden Sugar Disguises',
      stat: '50+ Aliases',
      statLabel: 'used on Indian labels (Maltodextrin, Invert Sugar, Liquid Glucose)',
      desc: 'By fragmenting sugars across multiple technical names, manufacturers prevent "Sugar" from appearing at the top of the ingredient declaration. Products advertised as "No Added Refined Sugar" often rely on high-glycemic syrups.',
      action: 'IngrelytIQ aggregates all simple carbohydrates and shows the true added sugar density against ICMR guidelines.',
      badge: 'Sugar Clarity',
      color: 'border-rose-200 bg-rose-50/40 text-rose-950',
    },
    {
      title: 'The Namkeen Sodium Bomb',
      stat: '800-1200mg',
      statLabel: 'sodium per 100g in typical packaged Bhujia, Sev, and Instant Noodles',
      desc: 'A single 70-100g tea-time snack packet frequently delivers 40% to 60% of the entire daily adult sodium ceiling (2,000 mg/day recommended by ICMR-NIN).',
      action: 'IngrelytIQ visualizes salt content as a percentage of your daily limit rather than just milligrams in tiny font.',
      badge: 'Hypertension Watch',
      color: 'border-slate-200 bg-slate-50/60 text-slate-900',
    },
  ];

  return (
    <section id="india-focus" className="py-16 md:py-24 bg-gradient-to-b from-white via-emerald-50/20 to-slate-50 border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheckIcon className="w-3.5 h-3.5 text-emerald-700" />
            <span>Built Specifically for Indian Grocery Aisles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Why Food Transparency Matters Most in India
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            India is experiencing a rapid surge in packaged food consumption. Here are the 4 systemic label practices IngrelytIQ helps you see through:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-7 border ${item.color} shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono font-bold uppercase px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200/80">
                    {item.badge}
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-black text-slate-900 block leading-none">
                      {item.stat}
                    </span>
                  </div>
                </div>

                <div className="text-xs font-semibold text-slate-500 mb-4">
                  {item.statLabel}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-2.5">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  {item.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/60 flex items-start gap-2.5 text-xs font-semibold text-emerald-900 bg-white/70 p-3 rounded-xl">
                <LeafIcon className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{item.action}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
