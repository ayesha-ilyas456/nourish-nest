'use client';

import React, { useMemo, useRef, useState, useEffect } from 'react';
import { AlertTriangle, Lightbulb, TrendingUp, Sparkles, Send } from 'lucide-react';
import { askData, buildInsights } from '@/lib/analytics';
import type { Order, Product } from '@/lib/types';

const TONE = {
  warn: { icon: AlertTriangle, box: 'bg-[#fbeee6] text-rust' },
  good: { icon: TrendingUp, box: 'bg-[#eef0e2] text-olive' },
  idea: { icon: Lightbulb, box: 'bg-[#fbf1dc] text-bark' },
};

export function InsightList({ products, orders, limit }: { products: Product[]; orders: Order[]; limit?: number }) {
  const insights = useMemo(() => buildInsights(products, orders).slice(0, limit ?? 99), [products, orders, limit]);
  if (!insights.length) return <p className="text-sm text-bark/65">No insights yet. They appear as orders come in.</p>;
  return (
    <ul className="space-y-3">
      {insights.map((i, n) => {
        const T = TONE[i.tone];
        return (
          <li key={i.id} className="flex animate-rise gap-3 rounded-xl border border-line p-4" style={{ animationDelay: `${n * 70}ms` }}>
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${T.box}`}><T.icon size={17} /></span>
            <div>
              <p className="text-sm font-semibold text-bark">{i.title}</p>
              <p className="mt-0.5 text-sm text-bark/75">{i.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

const SUGGESTIONS = ['What is low on stock?', 'Best sellers this month', 'How are sales this week?', 'Pending orders'];

export function AskYourData({ products, orders }: { products: Product[]; orders: Order[] }) {
  const [log, setLog] = useState<{ q: string; a: string }[]>([]);
  const [shown, setShown] = useState('');
  const [q, setQ] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'nearest' }); }, [log, shown]);

  const ask = (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    const answer = askData(t, products, orders);
    setQ('');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setLog((l) => [...l, { q: t, a: answer }]); return; }
    // reveal the answer a few characters at a time
    setTyping(true); setShown('');
    let i = 0;
    const id = setInterval(() => {
      i += 3; setShown(answer.slice(0, i));
      if (i >= answer.length) { clearInterval(id); setLog((l) => [...l, { q: t, a: answer }]); setShown(''); setTyping(false); }
    }, 16);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="custom-scrollbar min-h-[11rem] flex-1 space-y-3 overflow-y-auto rounded-xl bg-cream p-4 text-sm" aria-live="polite">
        {log.length === 0 && !typing && <p className="text-bark/65">Ask a question about your shop and I will answer from your own products and orders.</p>}
        {log.map((m, i) => (
          <div key={i} className="space-y-1.5">
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-rust px-3.5 py-2 text-white">{m.q}</p>
            <p className="w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2 text-bark">{m.a}</p>
          </div>
        ))}
        {typing && <p className="w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2 text-bark">{shown}<span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-rust align-middle" /></p>}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => <button key={s} onClick={() => ask(s)} disabled={typing} className="rounded-full border border-sand px-3 py-1 text-xs hover:bg-parchment disabled:opacity-50">{s}</button>)}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ask about your shop" placeholder="Ask about stock, sales, orders" className="field flex-1" />
        <button type="submit" disabled={!q.trim() || typing} aria-label="Send" className="rounded-full bg-rust p-2.5 text-white hover:bg-bark disabled:opacity-40"><Send size={17} /></button>
      </form>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-bark/55"><Sparkles size={12} /> Answers are calculated from the data in this browser. Nothing is sent anywhere.</p>
    </div>
  );
}
