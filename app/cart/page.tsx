'use client';

import React from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductVisual from '@/components/ProductVisual';
import { useStore } from '@/lib/store';
import { Minus, Plus, Trash2, ShoppingBag, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { finalPrice, money } from '@/lib/pricing';
import { FREE_SHIPPING_FROM, SHIPPING_FEE, WHATSAPP } from '@/lib/config';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useStore();
  const subtotal = getCartTotal();
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

  const whatsapp = () => {
    const lines = cart.map((i) => `• ${i.name} (${i.weight}) x${i.quantity} = ${money(finalPrice(i) * i.quantity)}`);
    const msg = `Hi! I would like to place an order:\n\n${lines.join('\n')}\n\nSubtotal: ${money(subtotal)}\nDelivery: ${shipping ? money(shipping) : 'Free'}\nTotal: ${money(subtotal + shipping)}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center px-4 py-24 text-center">
          <ShoppingBag size={64} className="mb-5 text-sand" />
          <h1 className="font-display text-3xl font-semibold">Your cart is empty</h1>
          <p className="mb-8 mt-2 text-bark/70">Add a blend or two and they will wait for you here.</p>
          <Link href="/shop" className="btn-primary">Continue shopping</Link>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom py-10 md:py-14">
        <h1 className="mb-8 font-display text-4xl font-semibold">Shopping cart</h1>
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <div key={item.id} className="surface flex items-center gap-4 p-4">
                <Link href={`/product/${item.id}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-parchment"><ProductVisual product={item} /></Link>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-olive">{item.category} · {item.weight}</p>
                  <h2 className="truncate font-display text-lg font-semibold"><Link href={`/product/${item.id}`} className="hover:text-rust">{item.name}</Link></h2>
                  <p className="mt-0.5 text-sm text-rust font-semibold">{money(finalPrice(item))}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="inline-flex items-center rounded-full border border-line">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity" className="px-3 py-1.5 hover:text-rust"><Minus size={14} /></button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity" className="px-3 py-1.5 hover:text-rust"><Plus size={14} /></button>
                    </div>
                    <button onClick={() => { removeFromCart(item.id); toast.success('Removed from cart'); }} aria-label={`Remove ${item.name}`} className="text-bark/60 hover:text-rust"><Trash2 size={18} /></button>
                  </div>
                </div>
                <p className="shrink-0 text-lg font-bold text-bark">{money(finalPrice(item) * item.quantity)}</p>
              </div>
            ))}
            <button onClick={() => { clearCart(); toast.success('Cart cleared'); }} className="text-sm text-bark/65 underline-offset-4 hover:text-rust hover:underline">Clear cart</button>
          </div>

          <aside className="surface h-fit p-6 lg:sticky lg:top-40">
            <h2 className="mb-5 font-display text-2xl font-semibold">Order summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-bark/75">Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-bark/75">Delivery</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-line pt-4 text-lg font-bold text-rust"><dt>Total</dt><dd>{money(subtotal + shipping)}</dd></div>
            </dl>
            {shipping > 0 && <p className="mt-3 text-xs text-olive">Add {money(FREE_SHIPPING_FROM - subtotal)} more for free delivery.</p>}
            <div className="mt-6 space-y-3">
              <Link href="/checkout" className="btn-primary w-full">Proceed to checkout</Link>
              <button onClick={whatsapp} className="btn-whatsapp w-full"><MessageCircle size={18} /> Order on WhatsApp</button>
              <Link href="/shop" className="btn-outline w-full py-2.5">Continue shopping</Link>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </main>
  );
}
