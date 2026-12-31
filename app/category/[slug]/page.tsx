'use client';

import React, { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useCatalog } from '@/lib/catalog';
import { COLLECTIONS, categoriesInGroup, categoryBySlug, groupBySlug } from '@/lib/config';
import { finalPrice } from '@/lib/pricing';
import type { Product } from '@/lib/types';

/** Handles a category (muesli), a whole menu (breakfast-blends) or a collection (sale, new-arrivals, best-sellers). */
export default function CategoryPage() {
  const slug = String(useParams().slug);
  const products = useCatalog((s) => s.products);
  const [sort, setSort] = useState('popular');

  const cat = categoryBySlug(slug);
  const group = groupBySlug(slug);
  const title = cat?.name ?? group?.label ?? COLLECTIONS[slug] ?? slug.replace(/-/g, ' ');
  const blurb = cat?.blurb ?? group?.blurb ?? '';

  const list = useMemo(() => {
    const names = group ? categoriesInGroup(group.slug).map((c) => c.name) : [];
    const pick = (p: Product) =>
      cat ? p.category === cat.name :
      group ? names.includes(p.category) :
      slug === 'sale' ? !!(p.isSale || p.discount) :
      slug === 'new-arrivals' ? !!p.isNew :
      slug === 'best-sellers' ? !!p.isBestSelling : false;
    let out = products.filter(pick);
    if (sort === 'price_asc') out = [...out].sort((a, b) => finalPrice(a) - finalPrice(b));
    if (sort === 'price_desc') out = [...out].sort((a, b) => finalPrice(b) - finalPrice(a));
    if (sort === 'new') out = [...out].sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return out;
  }, [products, cat, group, slug, sort]);

  const siblings = group ? categoriesInGroup(group.slug) : cat ? categoriesInGroup(cat.group) : [];

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <section className="border-b border-line bg-parchment py-12">
        <div className="container-custom">
          <p className="text-sm text-olive"><Link href="/" className="hover:text-rust">Home</Link> / {title}</p>
          <h1 className="mt-2 font-display text-4xl font-semibold capitalize text-bark md:text-5xl">{title}</h1>
          {blurb && <p className="mt-2 max-w-xl text-bark/75">{blurb}</p>}
          {siblings.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {siblings.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} className={`rounded-full px-4 py-1.5 text-sm ${c.slug === slug ? 'bg-rust text-white' : 'bg-white text-bark ring-1 ring-line hover:bg-cream'}`}>{c.name}</Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container-custom py-10">
        <div className="mb-8 flex items-center justify-between">
          <p className="text-sm text-bark/70">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field w-auto rounded-full px-4">
            <option value="popular">Popular</option>
            <option value="new">New arrivals</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
        {list.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-lg text-bark/70">Nothing here yet.</p>
            <Link href="/shop" className="btn-outline mt-4">Browse the whole shop</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
