'use client';

import React from 'react';
import Link from 'next/link';
import { CATEGORIES, GROUPS, categoriesInGroup } from '@/lib/config';
import { useCatalog } from '@/lib/catalog';
import ProductVisual from './ProductVisual';

export default function Categories() {
  const products = useCatalog((s) => s.products);

  return (
    <section className="bg-cream py-16 md:py-20">
      <div className="container-custom space-y-14">
        <div>
          <h2 className="section-title">Shop by category</h2>
          <p className="mt-2 max-w-xl text-bark/75">Two shelves: breakfast blends made at home, and the nuts, seeds and fruits to go with them.</p>
        </div>

        {GROUPS.map((g) => (
          <div key={g.slug}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-2xl font-semibold text-bark">{g.label}</h3>
              <Link href={`/category/${g.slug}`} className="text-sm font-semibold text-rust underline-offset-4 hover:underline">See everything</Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {categoriesInGroup(g.slug).map((c) => {
                const sample = products.find((p) => p.category === c.name);
                const count = products.filter((p) => p.category === c.name).length;
                return (
                  <Link key={c.slug} href={`/category/${c.slug}`} className="group flex items-center gap-4 overflow-hidden rounded-2xl border border-line bg-white p-3 transition-shadow hover:shadow-[0_16px_34px_-22px_rgba(90,44,18,.5)]">
                    <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-parchment">
                      {sample && <ProductVisual product={sample} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-lg font-semibold text-bark group-hover:text-rust">{c.name}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-bark/70">{c.blurb}</p>
                      <p className="mt-1 text-xs text-olive">{count} {count === 1 ? 'product' : 'products'}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
        <span className="sr-only">{CATEGORIES.length} categories</span>
      </div>
    </section>
  );
}
