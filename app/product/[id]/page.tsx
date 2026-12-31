'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import ProductVisual from '@/components/ProductVisual';
import { useStore } from '@/lib/store';
import { useCatalog } from '@/lib/catalog';
import { useCatalogReady } from '@/lib/hooks';
import { categoryBySlug, CATEGORIES, WHATSAPP } from '@/lib/config';
import { finalPrice, inStock, money } from '@/lib/pricing';
import { Heart, ShoppingCart, MessageCircle, Minus, Plus, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProductPage() {
  const id = String(useParams().id);
  const router = useRouter();
  const ready = useCatalogReady();
  const products = useCatalog((s) => s.products);
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <main className="min-h-screen bg-white">
        <Header />
        <div className="container-custom py-28 text-center">
          {ready ? (
            <>
              <h1 className="font-display text-3xl font-semibold">We could not find that product</h1>
              <p className="mt-2 text-bark/70">It may have been removed or sold out for good.</p>
              <Link href="/shop" className="btn-primary mt-6">Back to the shop</Link>
            </>
          ) : <p className="text-bark/60">Loading…</p>}
        </div>
        <Footer />
      </main>
    );
  }

  const price = finalPrice(product);
  const saved = wishlist.some((i) => i.id === product.id);
  const available = inStock(product);
  const lowStock = available && product.stock <= 8;

  const group = categoryBySlug(CATEGORIES.find((c) => c.name === product.category)?.slug ?? '')?.group;
  const related = products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4);
  // "Pairs well with": breakfast blends pair with nuts/seeds/fruit, and the other way round
  const pairs = products.filter((p) => inStock(p) && p.id !== product.id && CATEGORIES.find((c) => c.name === p.category)?.group !== group).slice(0, 3);

  const add = () => { addToCart(product, qty); toast.success(`Added ${qty} to cart`); };
  const buyNow = () => { addToCart(product, qty); router.push('/cart'); };
  const whatsapp = () => {
    const msg = `Hi! I would like to order: ${product.name} (${product.weight}) x ${qty}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom py-10 md:py-14">
        <p className="mb-6 text-sm text-olive">
          <Link href="/" className="hover:text-rust">Home</Link> / <Link href={`/category/${CATEGORIES.find((c) => c.name === product.category)?.slug ?? 'shop'}`} className="hover:text-rust">{product.category}</Link> / {product.name}
        </p>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative mx-auto w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-parchment">
            <div className="aspect-[4/5]"><ProductVisual product={product} /></div>
            <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
              {product.isNew && <span className="rounded-full bg-honey px-3 py-1 text-xs font-semibold text-bark">New</span>}
              {product.discount ? <span className="rounded-full bg-rust px-3 py-1 text-xs font-semibold text-white">-{product.discount}%</span> : null}
            </div>
          </div>

          <div>
            <p className="text-sm text-olive">{product.category} · {product.weight}</p>
            <h1 className="mt-1 font-display text-4xl font-semibold leading-tight text-bark">{product.name}</h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-rust">{money(price)}</span>
              {product.discount ? <span className="text-xl text-bark/45 line-through">{money(product.price)}</span> : null}
            </div>

            <p className="mt-5 max-w-prose leading-relaxed text-bark/80">{product.description}</p>

            {product.details && product.details.length > 0 && (
              <ul className="mt-5 space-y-1.5 rounded-2xl bg-cream p-5 text-sm text-bark/85">
                {product.details.map((d) => <li key={d} className="flex gap-2"><span className="text-rust">•</span>{d}</li>)}
              </ul>
            )}

            <p className={`mt-5 flex items-center gap-2 text-sm font-semibold ${available ? (lowStock ? 'text-rust' : 'text-[#1f7a4d]') : 'text-rust'}`}>
              <span className={`h-2 w-2 rounded-full ${available ? (lowStock ? 'bg-rust' : 'bg-[#1f7a4d]') : 'bg-rust'}`} />
              {available ? (lowStock ? `Only ${product.stock} left` : 'In stock') : 'Out of stock'}
            </p>

            <div className="mt-6">
              <span className="mb-2 block text-sm font-semibold">Quantity</span>
              <div className="inline-flex items-center rounded-full border border-line">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="p-3 hover:text-rust"><Minus size={16} /></button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock || 1, qty + 1))} aria-label="Increase quantity" className="p-3 hover:text-rust"><Plus size={16} /></button>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex gap-3">
                <button onClick={add} disabled={!available} className="btn-primary flex-1 py-3.5"><ShoppingCart size={18} /> Add to cart</button>
                <button
                  onClick={() => { toggleWishlist(product); toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist'); }}
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={saved}
                  className={`rounded-full border px-4 transition-colors ${saved ? 'border-rust bg-rust text-white' : 'border-rust text-rust hover:bg-rust hover:text-white'}`}
                ><Heart size={18} fill={saved ? 'currentColor' : 'none'} /></button>
              </div>
              <button onClick={buyNow} disabled={!available} className="btn-outline w-full py-3.5">Buy now</button>
              <button onClick={whatsapp} className="btn-whatsapp w-full py-3.5"><MessageCircle size={18} /> Order on WhatsApp</button>
            </div>
          </div>
        </div>

        {pairs.length > 0 && (
          <section className="mt-16 rounded-3xl bg-cream p-6 md:p-8">
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold"><Sparkles size={20} className="text-rust" /> Pairs well with</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pairs.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-2xl font-semibold">More {product.category.toLowerCase()}</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
      <Footer />
    </main>
  );
}
