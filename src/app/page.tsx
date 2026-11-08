'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSearch from '@/components/HeroSearch';
import ProductPreview from '@/components/ProductPreview';
import ProductComparison from '@/components/ProductComparison';
import FreemiumRoadmap from '@/components/FreemiumRoadmap';
import IndiaFocus from '@/components/IndiaFocus';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';
import BarcodeModal from '@/components/BarcodeModal';
import AboutFounder from '@/components/AboutFounder';
import ProductDetailModal from '@/components/ProductDetailModal';
import { OffProduct } from '@/lib/open-food-facts';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';
import { Product } from '@/types/product';

export default function Home() {
  const [activeProduct, setActiveProduct] = useState<Product>(SAMPLE_PRODUCTS[0]);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [offProductDetail, setOffProductDetail] = useState<OffProduct | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top sticky navigation */}
      <Navbar onOpenScanner={() => setIsScannerOpen(true)} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section with Search, Barcode Hub & 3D Floating Products */}
        <HeroSearch
          activeProductId={activeProduct.id}
          onSelectProduct={(product) => setActiveProduct(product)}
          onOpenScanner={() => setIsScannerOpen(true)}
          onSelectOffProduct={(product) => setOffProductDetail(product)}
        />

        {/* Live Product Transparency Preview (Free V1: Nutrition, Ingredients, Declared Allergens) */}
        <ProductPreview product={activeProduct} />

        {/* Free V1: Limited 2-Product Comparison */}
        <ProductComparison
          initialProductA={activeProduct}
          initialProductB={SAMPLE_PRODUCTS.find((p) => p.id !== activeProduct.id) || SAMPLE_PRODUCTS[1]}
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
        onClose={() => setIsScannerOpen(false)}
      />

      {/* Open Food Facts Product Detail Modal */}
      <ProductDetailModal
        product={offProductDetail}
        onClose={() => setOffProductDetail(null)}
      />
    </div>
  );
}
