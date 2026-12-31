'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import NestCanvas from './NestCanvas';

export default function Hero() {
  const [q, setQ] = useState('');
  const ask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    window.dispatchEvent(new CustomEvent('nest:ask', { detail: q }));
    setQ('');
  };

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="container-custom grid items-center gap-8 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:py-20">
        <div>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] text-bark sm:text-5xl lg:text-6xl animate-rise">
            Homemade breakfast blends, and everything you stir into them.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-bark/75 animate-rise" style={{ animationDelay: '.12s' }}>
            Small-batch muesli, granola and overnight oats, plus nuts, seeds and dried fruits for the pantry.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row animate-rise" style={{ animationDelay: '.22s' }}>
            <Link href="/category/breakfast-blends" className="btn-primary px-8 py-3.5">Shop breakfast blends</Link>
            <Link href="/category/nuts-seeds-dried-fruits" className="btn-outline px-8 py-3.5">Nuts, seeds &amp; dried fruits</Link>
          </div>

          <form onSubmit={ask} className="mt-8 flex max-w-lg items-center gap-2 rounded-full border border-line bg-cream p-1.5 pl-5 animate-rise" style={{ animationDelay: '.32s' }}>
            <Sparkles size={18} className="shrink-0 text-rust" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Ask the Nest assistant"
              placeholder="What should I have for breakfast tomorrow?"
              className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-bark outline-none placeholder:text-bark/55"
            />
            <button type="submit" className="rounded-full bg-bark px-5 py-2.5 text-sm font-semibold text-cream transition-colors hover:bg-rust">Ask</button>
          </form>
        </div>

        {/* <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
          <NestCanvas />
        </div> */}
      </div>
    </section>
  );
}
