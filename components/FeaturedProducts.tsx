'use client';

import React from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import type { Product } from '@/lib/types';

interface Props { title: string; products: Product[]; subtitle?: string; href?: string; tinted?: boolean }

export default function FeaturedProducts({ title, products, subtitle, href, tinted }: Props) {
  if (!products.length) return null;
  return (
    <section className={`py-16 md:py-20 ${tinted ? 'bg-cream' : ''}`}>
      <div className="container-custom">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="mt-2 max-w-xl text-bark/75">{subtitle}</p>}
          </div>
          {href && <Link href={href} className="text-sm font-semibold text-rust underline-offset-4 hover:underline">See all</Link>}
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>
    </section>
  );
}
