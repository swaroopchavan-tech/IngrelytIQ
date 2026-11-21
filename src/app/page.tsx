'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSearch from '@/components/HeroSearch';
import ProductPreview from '@/components/ProductPreview';
import FeaturedPopularProducts from '@/components/FeaturedPopularProducts';
import ProductComparison from '@/components/ProductComparison';
import FreemiumRoadmap from '@/components/FreemiumRoadmap';
import IndiaFocus from '@/components/IndiaFocus';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';
import BarcodeModal from '@/components/BarcodeModal';
import AboutFounder from '@/components/AboutFounder';
import { OffProduct } from '@/lib/open-food-facts';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';

export default function Home() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerInitialMode, setScannerInitialMode] = useState<'camera' | 'manual'>('camera');
  const [activeOffProduct, setActiveOffProduct] = useState<OffProduct | null>(null);

  const openScanner = (mode: 'camera' | 'manual' = 'camera') => {
    setScannerInitialMode(mode);
    setIsScannerOpen(true);
  };

  const selectOffProduct = (product: OffProduct) => {
    setActiveOffProduct(product);
    requestAnimationFrame(() => {
      document.getElementById('searched-product-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top sticky navigation */}
      <Navbar onOpenScanner={openScanner} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section with Search, Barcode Hub & 3D Floating Products */}
        <HeroSearch
          onOpenScanner={openScanner}
          onSelectOffProduct={selectOffProduct}
        />

        <FeaturedPopularProducts onSelectAlternative={selectOffProduct} />

        {/* Live Product Transparency Preview (Free V1: Nutrition, Ingredients, Declared Allergens) */}
        {activeOffProduct && (
          <ProductPreview
            id="searched-product-preview"
            product={activeOffProduct}
            onSelectAlternative={selectOffProduct}
          />
        )}

        {/* Free V1: Limited 2-Product Comparison */}
        <ProductComparison
          initialProductA={SAMPLE_PRODUCTS[0]}
          initialProductB={SAMPLE_PRODUCTS[1]}
        />

        {/* Freemium Strategy & Roadmap Transparency Section */}
        <FreemiumRoadmap />

        {/* Indian Supermarket Nuances Section */}
        <IndiaFocus />

        {/* 3-Step Process & Charter */}
        <HowItWorks />

        {/* About the Founder */}
        <AboutFounder />
      </main>

      {/* Footer */}
      <Footer />

      {/* Barcode Scanner & EAN-13 Modal */}
      <BarcodeModal
        isOpen={isScannerOpen}
        initialMode={scannerInitialMode}
        onClose={() => setIsScannerOpen(false)}
        onProductFound={selectOffProduct}
      />
    </div>
  );
}
