'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useCatalog } from '@/lib/catalog';
import { CATEGORIES, GROUPS } from '@/lib/config';
import { finalPrice, money } from '@/lib/pricing';
import { SlidersHorizontal, X } from 'lucide-react';

const SORT_OPTIONS = [
  { label: 'Popular', value: 'popular' },
  { label: 'New arrivals', value: 'new' },
  { label: 'Price: low to high', value: 'price_asc' },
  { label: 'Price: high to low', value: 'price_desc' },
];

function ShopInner() {
  const params = useSearchParams();
  const q = (params.get('q') || '').trim().toLowerCase();
  const products = useCatalog((s) => s.products);

  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('popular');
  const [maxPrice, setMaxPrice] = useState(0); // 0 = no limit
  const [showFilters, setShowFilters] = useState(false);

  const ceiling = Math.max(1000, Math.ceil(Math.max(...products.map(finalPrice), 0) / 500) * 500);
  const limit = maxPrice || ceiling;

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      const matchCat = category === 'All' || p.category === category || (category === 'Sale' && (p.isSale || p.discount));
      const matchQ = !q || `${p.name} ${p.category} ${p.description} ${p.tags.join(' ')}`.toLowerCase().includes(q);
      return matchCat && matchQ && finalPrice(p) <= limit;
    });
    if (sortBy === 'new') list = [...list].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sortBy === 'popular') list = [...list].sort((a, b) => Number(!!b.isBestSelling) - Number(!!a.isBestSelling));
    if (sortBy === 'price_asc') list = [...list].sort((a, b) => finalPrice(a) - finalPrice(b));
    if (sortBy === 'price_desc') list = [...list].sort((a, b) => finalPrice(b) - finalPrice(a));
    return list;
  }, [products, category, sortBy, limit, q]);

  const reset = () => { setCategory('All'); setSortBy('popular'); setMaxPrice(0); };
  const pill = (active: boolean) => `w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${active ? 'bg-rust font-semibold text-white' : 'text-bark hover:bg-parchment'}`;

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="py-10 md:py-14">
        <div className="container-custom">
          <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-4xl font-semibold text-bark">{q ? `Results for “${params.get('q')}”` : 'Shop all'}</h1>
              <p className="mt-1 text-bark/70">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowFilters(true)} className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm md:hidden">
                <SlidersHorizontal size={16} /> Filters
              </button>
              <label className="sr-only" htmlFor="sort">Sort by</label>
              <select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="field w-auto rounded-full px-4">
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-10">
            <aside className={`w-64 shrink-0 space-y-6 ${showFilters ? 'fixed inset-0 z-50 block overflow-y-auto bg-white p-6 md:static md:z-auto md:p-0' : 'hidden md:block'}`}>
              <div className="flex items-center justify-between md:hidden">
                <h2 className="font-display text-xl font-semibold">Filters</h2>
                <button onClick={() => setShowFilters(false)} aria-label="Close filters"><X size={24} /></button>
              </div>

              <div>
                <h2 className="mb-3 font-display text-lg font-semibold">Category</h2>
                <div className="space-y-1">
                  {['All', ...GROUPS.flatMap((g) => CATEGORIES.filter((c) => c.group === g.slug).map((c) => c.name)), 'Sale'].map((c) => (
                    <button key={c} onClick={() => { setCategory(c); setShowFilters(false); }} className={pill(category === c)}>{c}</button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="price" className="mb-3 block font-display text-lg font-semibold">Max price</label>
                <input id="price" type="range" min={500} max={ceiling} step={100} value={limit} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-rust" />
                <p className="mt-1 text-sm text-bark/70">Up to {money(limit)}</p>
              </div>

              <button onClick={reset} className="btn-outline w-full py-2">Reset filters</button>
            </aside>

            <div className="flex-1">
              {filtered.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-lg text-bark/70">No products match your filters.</p>
                  <button onClick={reset} className="btn-outline mt-4">Clear filters</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default function ShopPage() {
  return <Suspense fallback={null}><ShopInner /></Suspense>;
}
