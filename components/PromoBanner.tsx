'use client';

import React from 'react';
import Link from 'next/link';

/** Two feature banners (same slot as the Gen Z and Sale banners in the reference site). */
export default function PromoBanner() {
  return (
    <section className="py-16 md:py-20">
      <div className="container-custom grid gap-6 md:grid-cols-2">
        <Link href="/category/overnight-oats" className="group relative flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl bg-parchment p-8 md:p-10">
          <svg className="absolute -right-10 -top-10 h-64 w-64 text-sand/60" viewBox="0 0 200 200" aria-hidden="true">
            {Array.from({ length: 26 }).map((_, i) => (
              <ellipse key={i} cx={100 + Math.cos(i * 0.9) * (20 + i * 3)} cy={100 + Math.sin(i * 0.9) * (20 + i * 3)} rx="9" ry="4.5" transform={`rotate(${i * 37} ${100 + Math.cos(i * 0.9) * (20 + i * 3)} ${100 + Math.sin(i * 0.9) * (20 + i * 3)})`} fill="currentColor" />
            ))}
          </svg>
          <h3 className="relative font-display text-3xl font-semibold text-bark">Breakfast, ready tonight</h3>
          <p className="relative mt-2 max-w-sm text-bark/75">Overnight oats mixes: add milk or yogurt before bed and it is done by morning.</p>
          <span className="relative mt-5 inline-flex w-fit rounded-full bg-bark px-6 py-2.5 text-sm font-semibold text-cream transition-colors group-hover:bg-rust">Shop overnight oats</span>
        </Link>

        <Link href="/category/sale" className="group relative flex min-h-[18rem] flex-col justify-end overflow-hidden rounded-3xl bg-bark p-8 text-cream md:p-10">
          <svg className="absolute -right-6 -top-6 h-56 w-56 text-honey/25" viewBox="0 0 200 200" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => <circle key={i} cx="100" cy="100" r={20 + i * 20} fill="none" stroke="currentColor" strokeWidth="2" />)}
          </svg>
          <h3 className="relative font-display text-3xl font-semibold">Pantry picks on sale</h3>
          <p className="relative mt-2 max-w-sm text-cream/80">Selected nuts, dried fruits and granola at a lower price while stock lasts.</p>
          <span className="relative mt-5 inline-flex w-fit rounded-full bg-honey px-6 py-2.5 text-sm font-semibold text-bark transition-colors group-hover:bg-white">See the sale</span>
        </Link>
      </div>
    </section>
  );
}
