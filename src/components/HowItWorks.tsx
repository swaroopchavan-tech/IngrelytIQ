import React from 'react';
import { BarcodeIcon, ShieldCheckIcon, HeartPulseIcon, SparklesIcon, CheckCircleIcon } from './Icons';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Scan Barcode or Search Product',
      desc: 'Point your camera at any Indian packaged food barcode (EAN-13, 890 series) or enter the product name to fetch verified FSSAI packaging data.',
      icon: BarcodeIcon,
      accent: 'from-emerald-500 to-teal-600',
    },
    {
      step: '02',
      title: 'Automated FSSAI & Label Audit',
      desc: 'We decode manufacturer fine-print: converting confusing chemical names (INS codes), highlighting hidden sugars, and detecting stealth palm oil.',
      icon: ShieldCheckIcon,
      accent: 'from-teal-500 to-emerald-700',
    },
    {
      step: '03',
      title: 'Make Uncompromised Choices',
      desc: 'See objective facts aligned with ICMR-NIN Indian dietary limits, not promotional front-of-pack buzzwords. No paid ratings, no sponsored rankings.',
      icon: HeartPulseIcon,
      accent: 'from-emerald-600 to-green-700',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 md:py-24 bg-white border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>Simple 3-Step Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How IngrelytIQ Works
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            Food packaging in India is often designed to confuse. IngrelytIQ brings total clarity back into the hands of 1.4 billion consumers.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="relative bg-slate-50/70 hover:bg-white rounded-3xl p-8 border border-slate-200/80 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-700/5 transition-all group"
              >
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${item.accent} text-white flex items-center justify-center shadow-md shadow-emerald-700/15 group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-3xl font-black text-slate-200 group-hover:text-emerald-200 transition-colors">
                    {item.step}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-emerald-900 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Trust Charter Box */}
        <div id="transparency-promise" className="mt-16 rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white p-8 sm:p-10 shadow-xl">
          <div className="max-w-3xl">
            <span className="px-3 py-1 rounded-md bg-emerald-500/30 text-emerald-200 text-xs font-mono uppercase tracking-wider font-bold">
              The IngrelytIQ Transparency Charter
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-4 tracking-tight">
              Why Indian Families Can Trust IngrelytIQ
            </h3>
            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed mb-6">
              Unlike review platforms funded by FMCG brand marketing budgets, IngrelytIQ does not sell featured spots, nor do we let food companies modify ratings. We simply transcribe and benchmark publicly published ingredient data against scientific nutrition thresholds.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>Zero brand sponsorships or sponsored scores</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>FSSAI Labelling &amp; Display compliant calculations</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>ICMR-NIN safe dietary upper bounds</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <span>Transparent E-number &amp; INS code decoder</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
