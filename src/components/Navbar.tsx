'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BarcodeIcon, CameraIcon, ShieldCheckIcon } from './Icons';

interface NavbarProps {
  onOpenScanner: (mode?: 'camera' | 'manual') => void;
  onSelectCategory?: (category: string) => void;
}

export default function Navbar({ onOpenScanner }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-emerald-100/70 bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Tagline */}
          <div className="flex items-center space-x-3">
            <a href="#" className="flex items-center gap-2.5 group">
              <Image
                src="/ingrelytiq-logo.png"
                alt="IngrelytIQ green apple logo"
                width={64}
                height={43}
                className="w-14 h-10 rounded-xl object-contain shadow-md shadow-emerald-700/20 transition-transform group-hover:scale-105"
                priority
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-2xl tracking-tight text-slate-900 group-hover:text-emerald-800 transition-colors">
                    Ingrelyt<span className="text-emerald-600">IQ</span>
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 rounded">
                    India
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-500 tracking-wide">
                  Know What&apos;s Inside.
                </span>
              </div>
            </a>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-7">
            <a
              href="#product-preview"
              className="text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors"
            >
              Label Audit
            </a>
            <a
              href="#product-comparison"
              className="text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors"
            >
              Compare (Free V1)
            </a>
            <a
              href="#india-focus"
              className="text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors flex items-center gap-1.5"
            >
              <span>FSSAI Standards</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </a>
            <a
              href="#freemium-roadmap"
              className="text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors"
            >
              Roadmap &amp; Free Tier
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors"
            >
              How It Works
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="hidden sm:flex items-center space-x-3">
            <button
              onClick={() => onOpenScanner('manual')}
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 transition-all hover:shadow-xs active:scale-95 cursor-pointer"
            >
              <BarcodeIcon className="w-4 h-4 text-emerald-700" />
              <span>Enter Barcode</span>
            </button>

            <button
              onClick={() => onOpenScanner('camera')}
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <CameraIcon className="w-4 h-4" />
              <span>Scan Product</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => onOpenScanner('camera')}
              type="button"
              className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
              aria-label="Scan product"
            >
              <CameraIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-emerald-100 bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg">
          <div className="flex items-center gap-2 p-2 bg-emerald-50 rounded-lg text-xs font-semibold text-emerald-800">
            <ShieldCheckIcon className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>100% Independent Indian Packaged Food Transparency</span>
          </div>
          <a
            href="#product-preview"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50 rounded-md"
          >
            Live Label Preview
          </a>
          <a
            href="#product-comparison"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50 rounded-md"
          >
            Compare Products (Free V1)
          </a>
          <a
            href="#freemium-roadmap"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50 rounded-md"
          >
            Freemium &amp; Roadmap
          </a>
          <a
            href="#india-focus"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50 rounded-md"
          >
            FSSAI Standards &amp; Palm Oil
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50 rounded-md"
          >
            How It Works
          </a>

          <div className="pt-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenScanner('camera');
              }}
              className="w-full py-3 px-4 rounded-xl font-bold text-center text-white bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-2"
            >
              <CameraIcon className="w-5 h-5" />
              <span>Scan Barcode Now</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
