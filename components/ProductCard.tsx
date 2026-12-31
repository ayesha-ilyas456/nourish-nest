'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import type { Product } from '@/lib/types';
import { Heart, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { finalPrice, inStock, money } from '@/lib/pricing';
import { WHATSAPP } from '@/lib/config';
import ProductVisual from './ProductVisual';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.some((i) => i.id === product.id);
  const available = inStock(product);
  const price = finalPrice(product);

  const onAdd = () => { addToCart(product); toast.success('Added to cart'); };
  const onSave = () => { toggleWishlist(product); toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist'); };
  const onWhatsApp = () => {
    const msg = `Hi! I would like to order: ${product.name} (${product.weight})`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  return (
    <article className="product-card">
      <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
        {product.isNew && <span className="rounded-full bg-honey px-2.5 py-0.5 text-xs font-semibold text-bark">New</span>}
        {product.isBestSelling && <span className="rounded-full bg-olive px-2.5 py-0.5 text-xs font-semibold text-white">Bestseller</span>}
        {product.discount ? <span className="rounded-full bg-rust px-2.5 py-0.5 text-xs font-semibold text-white">-{product.discount}%</span> : null}
      </div>

      <button
        onClick={onSave}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        aria-pressed={saved}
        className={`absolute right-3 top-3 z-10 rounded-full p-2 transition-colors ${saved ? 'bg-rust text-white' : 'bg-white/90 text-bark hover:bg-rust hover:text-white'}`}
      >
        <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
      </button>

      <Link href={`/product/${product.id}`} className="block aspect-[4/5] overflow-hidden bg-parchment">
        <div className="product-visual h-full w-full">
          <ProductVisual product={product} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-olive">{product.category} · {product.weight}</p>
        <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug text-bark">
          <Link href={`/product/${product.id}`} className="hover:text-rust">{product.name}</Link>
        </h3>
        <div className="mb-4 mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold text-rust">{money(price)}</span>
          {product.discount ? <span className="text-sm text-bark/50 line-through">{money(product.price)}</span> : null}
        </div>

        <div className="mt-auto flex gap-2">
          <button onClick={onAdd} disabled={!available} className="btn-primary flex-1 px-4 py-2.5">
            {available ? 'Add to cart' : 'Sold out'}
          </button>
          <button onClick={onWhatsApp} aria-label={`Order ${product.name} on WhatsApp`} className="rounded-full bg-[#1f7a4d] px-3.5 text-white transition-colors hover:bg-[#165c3a]">
            <MessageCircle size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
