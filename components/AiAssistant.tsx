'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Sparkles, Send, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCatalog } from '@/lib/catalog';
import { useStore } from '@/lib/store';
import { localReply } from '@/lib/assistant';
import { finalPrice, money } from '@/lib/pricing';
import type { Product } from '@/lib/types';
import Link from 'next/link';

interface Msg { role: 'user' | 'bot'; text: string; products?: Product[] }

const CHIPS = ['A quick breakfast for busy mornings', 'Something crunchy and sweet', 'Gift ideas', 'Options under PKR 1500'];
const HELLO: Msg = { role: 'bot', text: 'Assalam o alaikum! I am the Nest assistant. Tell me what you feel like for breakfast and I will pick from the shop.' };

/** Floating chat assistant. Uses /api/chat (Claude) when configured, otherwise the built-in recommender. */
export default function AiAssistant() {
  const products = useCatalog((s) => s.products);
  const addToCart = useStore((s) => s.addToCart);
  const [open, setOpen] = useState(false);
  const [seenOnce, setSeenOnce] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([HELLO]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const history = useRef<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const productsRef = useRef(products);
  productsRef.current = products;

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy, open]);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setOpen(true); setSeenOnce(true);
    setMsgs((m) => [...m, { role: 'user', text }]);
    setInput(''); setBusy(true);
    history.current.push({ role: 'user', content: text });

    const list = productsRef.current;
    const local = localReply(text, list);
    let reply = local.text;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          messages: history.current.slice(-8),
          catalog: list.map((p) => ({ name: p.name, category: p.category, weight: p.weight, price: finalPrice(p), tags: p.tags })),
        }),
      });
      if (res.ok) { const d = await res.json(); if (d.text) reply = d.text; }
    } catch { /* offline or not configured: keep the built-in reply */ }

    // small pause so the typing dots are visible even for instant local replies
    await new Promise((r) => setTimeout(r, 450));
    history.current.push({ role: 'assistant', content: reply });
    setMsgs((m) => [...m, { role: 'bot', text: reply, products: local.products }]);
    setBusy(false);
  }, [busy]);

  // allow other parts of the page (hero prompt) to talk to the assistant
  useEffect(() => {
    const onAsk = (e: Event) => { const q = (e as CustomEvent<string>).detail; if (q) send(q); };
    window.addEventListener('nest:ask', onAsk);
    return () => window.removeEventListener('nest:ask', onAsk);
  }, [send]);

  return (
    <>
      {!open && (
        <button
          onClick={() => { setOpen(true); setSeenOnce(true); }}
          aria-label="Open the Nest assistant"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-rust px-5 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(186,81,31,.7)] transition-colors hover:bg-bark"
        >
          {!seenOnce && <span className="absolute inset-0 -z-10 animate-ring rounded-full bg-rust" aria-hidden="true" />}
          <Sparkles size={18} /> Ask Nest AI
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Nest assistant"
          className="fixed bottom-4 right-4 z-50 flex h-[min(34rem,calc(100vh-2rem))] w-[min(24rem,calc(100vw-2rem))] animate-pop flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_60px_-20px_rgba(90,44,18,.5)]"
        >
          <header className="flex items-center justify-between bg-bark px-4 py-3 text-cream">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-honey text-bark"><Sparkles size={16} /></span>
              <div className="leading-tight">
                <p className="font-display text-base font-semibold">Nest assistant</p>
                <p className="text-xs text-cream/70">Suggestions from our shop</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1.5 hover:bg-white/10"><X size={18} /></button>
          </header>

          <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto bg-cream p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} animate-pop`}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'rounded-br-md bg-rust text-white' : 'rounded-bl-md border border-line bg-white text-bark'}`}>
                  {m.text}
                </div>
                {m.products && m.products.length > 0 && (
                  <ul className="mt-2 w-full max-w-[92%] space-y-2">
                    {m.products.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-2.5">
                        <Link href={`/product/${p.id}`} className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-bark hover:text-rust">{p.name}</p>
                          <p className="text-xs text-olive">{p.weight} · {money(finalPrice(p))}</p>
                        </Link>
                        <button onClick={() => { addToCart(p); toast.success('Added to cart'); }} className="rounded-full bg-parchment px-3 py-1.5 text-xs font-semibold text-rust hover:bg-rust hover:text-white">
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3 w-fit" aria-label="Typing">
                {[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-dots rounded-full bg-sand" style={{ animationDelay: `${d * 0.16}s` }} />)}
              </div>
            )}
            {msgs.length === 1 && !busy && (
              <div className="flex flex-wrap gap-2 pt-1">
                {CHIPS.map((c) => (
                  <button key={c} onClick={() => send(c)} className="rounded-full border border-sand bg-white px-3 py-1.5 text-xs text-bark hover:bg-parchment">{c}</button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 border-t border-line bg-white p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} aria-label="Message" placeholder="Ask about a blend, a budget, a gift" className="field flex-1" />
            <button type="submit" disabled={!input.trim() || busy} aria-label="Send" className="rounded-full bg-rust p-2.5 text-white hover:bg-bark disabled:opacity-40"><Send size={17} /></button>
          </form>
        </section>
      )}
    </>
  );
}
