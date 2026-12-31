'use client';

import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import Categories from '@/components/Categories';
import FeaturedProducts from '@/components/FeaturedProducts';
import PromoBanner from '@/components/PromoBanner';
import { useCatalog } from '@/lib/catalog';
import { FREE_SHIPPING_FROM } from '@/lib/config';
import { money } from '@/lib/pricing';
import { Leaf, MessageCircle, Truck } from 'lucide-react';

export default function Home() {
  const products = useCatalog((s) => s.products);
  const newArrivals = products.filter((p) => p.isNew);
  const bestSelling = products.filter((p) => p.isBestSelling);
  const sale = products.filter((p) => p.isSale || p.discount);

  const features = [
    { icon: Leaf, title: 'Homemade blends', text: 'Muesli, granola and oat mixes put together in small batches.' },
    { icon: Truck, title: 'Free delivery over ' + money(FREE_SHIPPING_FROM), text: 'A small flat fee applies to smaller orders.' },
    { icon: MessageCircle, title: 'Order your way', text: 'Cash on Delivery, bank transfer, or just message us on WhatsApp.' },
  ];

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <Hero />
      <Categories />
      <FeaturedProducts title="New arrivals" subtitle="Fresh on the shelf this month." products={newArrivals} href="/category/new-arrivals" />
      <PromoBanner />
      <FeaturedProducts tinted title="Best sellers" subtitle="What most customers add to their cart first." products={bestSelling} href="/category/best-sellers" />
      <FeaturedProducts title="On sale" subtitle="Lower prices on selected products while stock lasts." products={sale} href="/category/sale" />

      <section className="border-t border-line bg-parchment py-14">
        <div className="container-custom grid gap-8 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-rust ring-1 ring-line"><f.icon size={22} /></span>
              <div>
                <h3 className="font-display text-lg font-semibold text-bark">{f.title}</h3>
                <p className="mt-1 text-sm text-bark/75">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
