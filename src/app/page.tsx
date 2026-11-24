'use client';

import React, { useRef, useState } from 'react';
import Navbar from '@/components/Navbar';
import HeroSearch from '@/components/HeroSearch';
import ProductPreview from '@/components/ProductPreview';
import FeaturedPopularProducts, { FeaturedProductDetailStatus } from '@/components/FeaturedPopularProducts';
import ProductComparison from '@/components/ProductComparison';
import FreemiumRoadmap from '@/components/FreemiumRoadmap';
import IndiaFocus from '@/components/IndiaFocus';
import HowItWorks from '@/components/HowItWorks';
import Footer from '@/components/Footer';
import BarcodeModal from '@/components/BarcodeModal';
import AboutFounder from '@/components/AboutFounder';
import { OffProduct } from '@/lib/open-food-facts';
import { lookupFeaturedProduct, type FeaturedProductPresentation } from '@/lib/featured-products';
import { SAMPLE_PRODUCTS } from '@/data/sample-products';
import { Product } from '@/types/product';

export default function Home() {
  const [activeProduct, setActiveProduct] = useState<Product>(SAMPLE_PRODUCTS[0]);
  const [showProductPreview, setShowProductPreview] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [activeOffProduct, setActiveOffProduct] = useState<OffProduct | null>(null);
  const [activeFeaturedProduct, setActiveFeaturedProduct] = useState<FeaturedProductPresentation | null>(null);
  const [featuredLookup, setFeaturedLookup] = useState<{
    status: 'loading' | 'error' | 'not_found';
    message: string | null;
  } | null>(null);
  const featuredLookupId = useRef(0);

  const selectOffProduct = (product: OffProduct) => {
    featuredLookupId.current += 1;
    setActiveFeaturedProduct(null);
    setFeaturedLookup(null);
    setActiveOffProduct(product);
    setShowProductPreview(true);
    requestAnimationFrame(() => {
      document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const selectDemoProduct = (product: Product) => {
    featuredLookupId.current += 1;
    setActiveFeaturedProduct(null);
    setFeaturedLookup(null);
    setActiveProduct(product);
    setActiveOffProduct(null);
    setShowProductPreview(true);
    requestAnimationFrame(() => {
      document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const runFeaturedLookup = async (
    product: FeaturedProductPresentation,
    forceRefresh = false,
  ) => {
    const lookupId = ++featuredLookupId.current;
    setActiveFeaturedProduct(product);
    setActiveOffProduct(null);
    setFeaturedLookup({ status: 'loading', message: null });
    setShowProductPreview(true);
    requestAnimationFrame(() => {
      document.getElementById('product-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    try {
      const result = await lookupFeaturedProduct(product.barcode, {
        forceRefresh,
        signal: AbortSignal.timeout(12_000),
      });
      if (featuredLookupId.current !== lookupId) return;

      if (result.status === 'found' && result.product?.barcode.replace(/\s/g, '') === product.barcode) {
        setActiveOffProduct(result.product);
        setFeaturedLookup(null);
        return;
      }

      const isNotFound = result.status === 'not_found';
      setFeaturedLookup({
        status: isNotFound ? 'not_found' : 'error',
        message: result.status === 'found'
          ? 'The returned product record did not match the selected barcode. No product analysis is shown.'
          : result.message ?? 'Open Food Facts did not return this product record. Nutrition and ingredient details remain unavailable.',
      });
    } catch (error) {
      if (featuredLookupId.current !== lookupId) return;
      setFeaturedLookup({
        status: 'error',
        message: error instanceof Error ? error.message : 'Open Food Facts could not be reached. Please retry.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top sticky navigation */}
      <Navbar onOpenScanner={() => setIsScannerOpen(true)} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section with Search, Barcode Hub & 3D Floating Products */}
        <HeroSearch
          activeProductId={activeProduct.id}
          onSelectProduct={selectDemoProduct}
          onOpenScanner={() => setIsScannerOpen(true)}
          onSelectOffProduct={selectOffProduct}
        />

        <FeaturedPopularProducts onSelectProduct={(product) => { void runFeaturedLookup(product); }} />

        {/* Live Product Transparency Preview (Free V1: Nutrition, Ingredients, Declared Allergens) */}
        {showProductPreview && (activeFeaturedProduct ? (
          activeOffProduct ? (
            <ProductPreview product={activeOffProduct} onSelectAlternative={selectOffProduct} />
          ) : featuredLookup ? (
            <FeaturedProductDetailStatus
              product={activeFeaturedProduct}
              status={featuredLookup.status}
              message={featuredLookup.message}
              onRetry={() => { void runFeaturedLookup(activeFeaturedProduct, true); }}
            />
          ) : null
        ) : (
          <ProductPreview
            product={activeOffProduct ?? activeProduct}
            onSelectAlternative={selectOffProduct}
          />
        ))}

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
        onProductFound={selectOffProduct}
      />
    </div>
  );
}
