import React from 'react';
import Image from 'next/image';
import { ShieldCheckIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <Image
                src="/ingrelytiq-logo.png"
                alt="IngrelytIQ green apple logo"
                width={64}
                height={43}
                className="w-14 h-10 rounded-xl object-contain shadow-md shadow-emerald-700/20"
              />
              <div className="flex flex-col">
                <span className="font-extrabold text-2xl text-white tracking-tight">
                  Ingrelyt<span className="text-emerald-400">IQ</span>
                </span>
                <span className="text-xs text-slate-400 font-medium tracking-wide">
                  Know What&apos;s Inside.
                </span>
              </div>
            </div>

            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              IngrelytIQ is India&apos;s dedicated consumer food transparency platform. We believe every Indian family deserves uncompromised, objective facts about what they feed their children.
            </p>

            <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold pt-2">
              <ShieldCheckIcon className="w-4 h-4" />
              <span>100% Free of Corporate FMCG Sponsorships</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Food Intelligence
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#product-preview" className="hover:text-emerald-400 transition-colors">
                  Live FSSAI Label Audit
                </a>
              </li>
              <li>
                <a href="#product-comparison" className="hover:text-emerald-400 transition-colors">
                  Compare Products (Free V1)
                </a>
              </li>
              <li>
                <a href="#freemium-roadmap" className="hover:text-emerald-400 transition-colors">
                  Freemium Plan &amp; Roadmap
                </a>
              </li>
              <li>
                <a href="#india-focus" className="hover:text-emerald-400 transition-colors">
                  Palm Oil Detection
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-emerald-400 transition-colors">
                  How IngrelytIQ Works
                </a>
              </li>
            </ul>
          </div>

          {/* Standards & Guidelines */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Public Guidance &amp; Data Sources
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>World Health Organization dietary guidance</li>
              <li>European Food Safety Authority caffeine guidance</li>
              <li>FSSAI regulations directory</li>
              <li>Open Food Facts community product records</li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="pt-8 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-800 text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-300 block mb-1">Consumer Transparency Disclaimer:</strong>
            IngrelytIQ presents ingredient, allergen, and nutrition data reported by Open Food Facts, a community-maintained database. Records may be incomplete or incorrect and are not independently verified by IngrelytIQ. Health notes link to public guidance and do not provide personal medical advice; always check the current product packaging.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
            <div>
              © {new Date().getFullYear()} IngrelytIQ India. All rights reserved.
            </div>
            <div className="flex space-x-6">
              <span>Food Label Transparency</span>
              <span>Made for Indian Consumers</span>
              <span>Vercel Powered</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
