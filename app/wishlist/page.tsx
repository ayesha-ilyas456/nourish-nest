'use client';

import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useStore } from '@/lib/store';
import { useCatalog } from '@/lib/catalog';
import { Heart } from 'lucide-react';

export default function WishlistPage() {
  const wishlist = useStore((s) => s.wishlist);
  const live = useCatalog((s) => s.products);
  // prefer the live catalogue entry (current price and stock), fall back to the saved copy
  const items = wishlist.map((w) => live.find((p) => p.id === w.id) ?? w);

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom py-10 md:py-14">
        <h1 className="font-display text-4xl font-semibold">My wishlist</h1>
        <p className="mt-1 text-bark/70">{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>

        {items.length === 0 ? (
          <div className="flex flex-col items-center py-20 text-center">
            <Heart size={64} className="mb-5 text-sand" />
            <h2 className="font-display text-2xl font-semibold">Nothing saved yet</h2>
            <p className="mb-8 mt-2 text-bark/70">Tap the heart on any product to keep it here.</p>
            <Link href="/shop" className="btn-primary">Explore the shop</Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
