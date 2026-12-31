'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { CATEGORIES } from '@/lib/config';
import { draftDescription } from '@/lib/analytics';
import type { Product } from '@/lib/types';

export type ProductForm = Omit<Product, 'id'>;

export const EMPTY_PRODUCT: ProductForm = {
  name: '', price: 0, discount: 0, category: CATEGORIES[0].name, images: [], description: '', details: [],
  weight: '', tags: [], isNew: false, isBestSelling: false, isSale: false, stock: 10,
};

const TAGS = ['quick', 'crunchy', 'sweet', 'protein', 'fibre', 'snack', 'gift', 'kids', 'budget'];

export default function ProductModal({ initial, onClose, onSave }: { initial: ProductForm; onClose: () => void; onSave: (p: ProductForm) => void }) {
  const [form, setForm] = useState<ProductForm>(initial);
  const [drafting, setDrafting] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const firstField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstField.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); if (timer.current) clearInterval(timer.current); };
  }, [onClose]);

  const set = <K extends keyof ProductForm>(k: K, v: ProductForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  const smartDraft = () => {
    if (!form.name.trim()) return toast.error('Add a product name first');
    const text = draftDescription(form.name, form.category, form.weight);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return set('description', text);
    setDrafting(true); set('description', '');
    let i = 0;
    timer.current = setInterval(() => {
      i += 2; set('description', text.slice(0, i));
      if (i >= text.length) { if (timer.current) clearInterval(timer.current); setDrafting(false); }
    }, 14);
  };

  const save = () => {
    if (!form.name.trim()) return toast.error('Product name is required');
    if (!(form.price > 0)) return toast.error('Enter a price above zero');
    if (!form.weight.trim()) return toast.error('Add a weight or pack size, e.g. 500 g');
    const discount = Math.min(90, Math.max(0, Number(form.discount) || 0));
    onSave({ ...form, name: form.name.trim(), weight: form.weight.trim(), discount: discount || undefined, isSale: form.isSale || discount > 0, stock: Math.max(0, Math.floor(Number(form.stock) || 0)) });
  };

  const check = (k: 'isNew' | 'isBestSelling' | 'isSale', label: string) => (
    <label key={k} className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={!!form[k]} onChange={(e) => set(k, e.target.checked)} className="accent-rust" /> {label}</label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bark/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={initial.name ? 'Edit product' : 'Add product'} className="custom-scrollbar max-h-[92vh] w-full max-w-lg animate-pop overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-display text-xl font-semibold">{initial.name ? 'Edit product' : 'Add product'}</h2>
          <button onClick={onClose} aria-label="Close" className="text-bark/60 hover:text-rust"><X size={22} /></button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label htmlFor="pm-name" className="mb-1 block text-sm font-semibold">Name *</label>
            <input id="pm-name" ref={firstField} className="field" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Honey Almond Granola" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="pm-cat" className="mb-1 block text-sm font-semibold">Category *</label>
              <select id="pm-cat" className="field" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="pm-weight" className="mb-1 block text-sm font-semibold">Weight / pack *</label>
              <input id="pm-weight" className="field" value={form.weight} onChange={(e) => set('weight', e.target.value)} placeholder="500 g" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="pm-price" className="mb-1 block text-sm font-semibold">Price (PKR) *</label>
              <input id="pm-price" type="number" min={0} className="field" value={form.price || ''} onChange={(e) => set('price', Number(e.target.value))} />
            </div>
            <div>
              <label htmlFor="pm-disc" className="mb-1 block text-sm font-semibold">Discount %</label>
              <input id="pm-disc" type="number" min={0} max={90} className="field" value={form.discount || ''} onChange={(e) => set('discount', Number(e.target.value))} />
            </div>
            <div>
              <label htmlFor="pm-stock" className="mb-1 block text-sm font-semibold">In stock</label>
              <input id="pm-stock" type="number" min={0} className="field" value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} />
            </div>
          </div>
          <div>
            <label htmlFor="pm-img" className="mb-1 block text-sm font-semibold">Photo URL (optional)</label>
            <input id="pm-img" type="url" className="field" value={form.images[0] ?? ''} onChange={(e) => set('images', e.target.value ? [e.target.value] : [])} placeholder="https://… leave empty to show the jar illustration" />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="pm-desc" className="text-sm font-semibold">Description</label>
              <button type="button" onClick={smartDraft} disabled={drafting} className="flex items-center gap-1.5 rounded-full bg-parchment px-3 py-1 text-xs font-semibold text-rust hover:bg-rust hover:text-white disabled:opacity-50"><Sparkles size={13} /> Smart draft</button>
            </div>
            <textarea id="pm-desc" rows={3} className="field resize-none" value={form.description} onChange={(e) => set('description', e.target.value)} />
            <p className="mt-1 text-xs text-bark/55">Smart draft writes a starting point from the name and category. Check it before saving.</p>
          </div>
          <div>
            <span className="mb-2 block text-sm font-semibold">Tags (used by search and the assistant)</span>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => {
                const on = form.tags.includes(t);
                return <button key={t} type="button" aria-pressed={on} onClick={() => set('tags', on ? form.tags.filter((x) => x !== t) : [...form.tags, t])} className={`rounded-full px-3 py-1 text-xs ${on ? 'bg-rust text-white' : 'bg-parchment text-bark hover:bg-sand/40'}`}>{t}</button>;
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-5">
            {check('isNew', 'New arrival')}{check('isBestSelling', 'Best seller')}{check('isSale', 'On sale')}
          </div>
        </div>

        <div className="flex gap-3 border-t border-line p-5">
          <button onClick={save} className="btn-primary flex-1">{initial.name ? 'Save changes' : 'Add product'}</button>
          <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
        </div>
      </div>
    </div>
  );
}
