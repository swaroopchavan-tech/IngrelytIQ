import React from 'react';
import { UserIcon, ShieldCheckIcon, HeartPulseIcon } from './Icons';

export default function AboutFounder() {
  return (
    <section id="about-founder" className="py-16 md:py-24 bg-slate-50/80 border-b border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
            <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
            <span>About the Founder</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            The Person Behind NutriScan
          </h2>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8">
              {/* Founder avatar placeholder */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-700/20">
                <UserIcon className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
              </div>

              <div className="text-center sm:text-left">
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  Mahesh Sr. Chavan
                </h3>
                <p className="text-sm text-emerald-700 font-semibold mt-1">Founder, NutriScan</p>
              </div>
            </div>

            {/* Mission box */}
            <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                  <HeartPulseIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-emerald-950 text-sm uppercase tracking-wider mb-2">
                    Mission
                  </h4>
                  <p className="text-sm sm:text-base text-emerald-900 leading-relaxed">
                    Help people in India make more informed food choices by making product ingredients, nutrition, allergens, and available food-safety information easier to understand.
                  </p>
                </div>
              </div>
            </div>

            {/* Value props */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <ShieldCheckIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Transparency First</p>
                <p className="text-[11px] text-slate-500 mt-1">No hidden agendas, no brand favoritism</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <HeartPulseIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Consumer Focused</p>
                <p className="text-[11px] text-slate-500 mt-1">Built for everyday Indian families</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
                <UserIcon className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">Community Driven</p>
                <p className="text-[11px] text-slate-500 mt-1">Powered by open food data</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
