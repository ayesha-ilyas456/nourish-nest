'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useStore } from '@/lib/store';
import { useCatalog } from '@/lib/catalog';
import { MessageCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { finalPrice, money } from '@/lib/pricing';
import { FREE_SHIPPING_FROM, SHIPPING_FEE, WHATSAPP } from '@/lib/config';

const PAYMENTS = [
  { value: 'Cash on Delivery', label: 'Cash on Delivery (COD)' },
  { value: 'Bank Transfer', label: 'Bank transfer (details shared on WhatsApp)' },
  { value: 'WhatsApp', label: 'Pay via WhatsApp' },
];

export default function CheckoutPage() {
  const { cart, getCartTotal, clearCart } = useStore();
  const addOrder = useCatalog((s) => s.addOrder);
  const [placedId, setPlacedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', city: '', notes: '', payment: PAYMENTS[0].value });

  const subtotal = getCartTotal();
  const shipping = subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [e.target.name]: e.target.value });

  const orderText = (id?: string) => {
    const lines = cart.map((i) => `• ${i.name} (${i.weight}) x${i.quantity}`);
    return `Hi! ${id ? `I placed order ${id}.` : 'I would like to place an order.'}\n\n${lines.join('\n')}\n\nTotal: ${money(total)}\nPayment: ${form.payment}\nName: ${form.name || '-'}\nPhone: ${form.phone || '-'}\nCity: ${form.city || '-'}\nAddress: ${form.address || '-'}`;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length) return toast.error('Your cart is empty');
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) return toast.error('Please fill in all required fields');
    setSubmitting(true);
    const id = `NN${Date.now().toString(36).toUpperCase()}${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    const sendToWhatsApp = form.payment === 'WhatsApp' || form.payment === 'Bank Transfer';
    const whatsappWindow = sendToWhatsApp ? window.open('', '_blank') : null;
    try {
      await addOrder({
        id, customer: form.name.trim(), phone: form.phone.trim(), city: form.city.trim(), address: form.address.trim(),
        email: form.email.trim(), notes: form.notes.trim(),
        items: cart.map((i) => ({ productId: i.id, name: i.name, qty: i.quantity, unitPrice: finalPrice(i) })),
        total, status: 'Pending', date: new Date().toISOString(), payment: form.payment,
      });
      if (sendToWhatsApp) {
        const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText(id))}`;
        if (whatsappWindow) {
          whatsappWindow.opener = null;
          whatsappWindow.location.href = url;
        } else {
          window.open(url, '_blank', 'noopener');
        }
      }
      clearCart();
      setPlacedId(id);
    } catch (error) {
      whatsappWindow?.close();
      console.error('Unable to place order:', error);
      toast.error('Your order could not be saved. Please try again or order through WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedId) {
    return (
      <main className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center px-4 py-24 text-center">
          <CheckCircle size={64} className="mb-5 text-[#1f7a4d]" />
          <h1 className="font-display text-4xl font-semibold">Thank you, your order is in</h1>
          <p className="mt-3 text-lg text-bark/75">Order number <strong className="text-bark">{placedId}</strong></p>
          <p className="mb-8 mt-1 text-bark/70">We will contact you shortly to confirm delivery.</p>
          <Link href="/" className="btn-primary">Back to home</Link>
        </div>
        <Footer />
      </main>
    );
  }

  if (!cart.length) {
    return (
      <main className="min-h-screen bg-white">
        <Header />
        <div className="flex flex-col items-center px-4 py-24 text-center">
          <h1 className="font-display text-3xl font-semibold">Nothing to check out yet</h1>
          <Link href="/shop" className="btn-primary mt-6">Browse the shop</Link>
        </div>
        <Footer />
      </main>
    );
  }

  const fields = [
    { label: 'Full name *', name: 'name', type: 'text', ph: 'Your name', ac: 'name' },
    { label: 'Phone number *', name: 'phone', type: 'tel', ph: '03XX XXXXXXX', ac: 'tel' },
    { label: 'Email (optional)', name: 'email', type: 'email', ph: 'you@example.com', ac: 'email' },
    { label: 'City *', name: 'city', type: 'text', ph: 'Your city', ac: 'address-level2' },
  ];

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom max-w-5xl py-10 md:py-14">
        <h1 className="mb-8 font-display text-4xl font-semibold">Checkout</h1>
        <div className="grid gap-10 lg:grid-cols-3">
          <form onSubmit={submit} className="space-y-6 lg:col-span-2">
            <fieldset className="surface p-6">
              <legend className="sr-only">Delivery details</legend>
              <h2 className="mb-5 font-display text-xl font-semibold">Delivery details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((f) => (
                  <div key={f.name}>
                    <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">{f.label}</label>
                    <input id={f.name} name={f.name} type={f.type} autoComplete={f.ac} value={(form as Record<string, string>)[f.name]} onChange={change} placeholder={f.ph} className="field" />
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label htmlFor="address" className="mb-1 block text-sm font-semibold">Full address *</label>
                  <textarea id="address" name="address" value={form.address} onChange={change} rows={3} placeholder="House #, street, area" className="field resize-none" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="notes" className="mb-1 block text-sm font-semibold">Order notes (optional)</label>
                  <textarea id="notes" name="notes" value={form.notes} onChange={change} rows={2} placeholder="Anything we should know?" className="field resize-none" />
                </div>
              </div>
            </fieldset>

            <fieldset className="surface p-6">
              <legend className="sr-only">Payment method</legend>
              <h2 className="mb-5 font-display text-xl font-semibold">Payment method</h2>
              <div className="space-y-3">
                {PAYMENTS.map((o) => (
                  <label key={o.value} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-colors ${form.payment === o.value ? 'border-rust bg-cream' : 'border-line hover:border-sand'}`}>
                    <input type="radio" name="payment" value={o.value} checked={form.payment === o.value} onChange={(e) => setForm({ ...form, payment: e.target.value })} className="accent-rust" />
                    <span className="text-sm font-medium">{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-4 text-base">{submitting ? 'Placing order…' : 'Place order'}</button>
            <button type="button" onClick={() => window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(orderText())}`, '_blank', 'noopener')} className="btn-whatsapp w-full py-4 text-base">
              <MessageCircle size={18} /> Confirm on WhatsApp instead
            </button>
          </form>

          <aside className="surface h-fit p-6 lg:sticky lg:top-40">
            <h2 className="mb-4 font-display text-xl font-semibold">Order summary</h2>
            <ul className="custom-scrollbar mb-4 max-h-60 space-y-3 overflow-y-auto text-sm">
              {cart.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 text-bark/80"><span className="truncate">{i.name} ×{i.quantity}</span><span>{money(finalPrice(i) * i.quantity)}</span></li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-bark/75">Subtotal</dt><dd>{money(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-bark/75">Delivery</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-lg font-bold text-rust"><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>
          </aside>
        </div>
      </div>
      <Footer />
    </main>
  );
}
