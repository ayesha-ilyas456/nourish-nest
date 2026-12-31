import type { Order, Product } from './types';
import { money } from './pricing';

/**
 * Dashboard "AI" = plain, transparent maths on your own products and orders
 * (moving averages, a straight-line trend, simple rules). Nothing leaves the browser.
 */

const DAY = 86400000;
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const live = (o: Order) => o.status !== 'Cancelled';

export interface DayPoint { key: string; label: string; value: number; orders: number }

export function revenueSeries(orders: Order[], days = 14): DayPoint[] {
  const out: DayPoint[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY);
    out.push({ key: dayKey(d), label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: 0, orders: 0 });
  }
  const idx = new Map(out.map((p, i) => [p.key, i]));
  for (const o of orders.filter(live)) {
    const i = idx.get(dayKey(new Date(o.date)));
    if (i !== undefined) { out[i].value += o.total; out[i].orders += 1; }
  }
  return out;
}

/** Straight-line trend (least squares) projected forward. Never below zero. */
export function forecast(series: number[], ahead = 7): number[] {
  const n = series.length;
  if (n < 2) return Array(ahead).fill(series[0] ?? 0);
  const xs = series.map((_, i) => i);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = series.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - mx) * (series[i] - my), 0);
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0) || 1;
  const slope = num / den;
  const icpt = my - slope * mx;
  return Array.from({ length: ahead }, (_, k) => Math.max(0, Math.round(icpt + slope * (n + k))));
}

export function unitsSold(orders: Order[], days = 30): Map<string, number> {
  const since = Date.now() - days * DAY;
  const m = new Map<string, number>();
  for (const o of orders.filter((o) => live(o) && new Date(o.date).getTime() >= since)) {
    for (const l of o.items) m.set(l.productId, (m.get(l.productId) ?? 0) + l.qty);
  }
  return m;
}

export interface Insight { id: string; tone: 'warn' | 'good' | 'idea'; title: string; body: string }

export function buildInsights(products: Product[], orders: Order[]): Insight[] {
  const out: Insight[] = [];
  const units = unitsSold(orders, 30);

  // 1. Low stock with days of cover
  for (const p of [...products].sort((a, b) => a.stock - b.stock).filter((p) => p.stock <= 8).slice(0, 3)) {
    const u = units.get(p.id) ?? 0;
    const perDay = u / 30;
    const cover = perDay > 0 ? Math.floor(p.stock / perDay) : null;
    const suggest = Math.max(10, Math.ceil(perDay * 21) - p.stock);
    out.push({
      id: `low-${p.id}`, tone: 'warn',
      title: p.stock === 0 ? `${p.name} is sold out` : `${p.name} is running low`,
      body: cover !== null
        ? `${p.stock} left. At about ${u} sold in 30 days that is roughly ${cover} days of cover. Restocking around ${suggest} units would cover the next three weeks.`
        : `${p.stock} left and no sales in 30 days, so there is no rush, but it is worth a look.`,
    });
  }

  // 2. Pending orders waiting more than a day
  const stale = orders.filter((o) => o.status === 'Pending' && Date.now() - new Date(o.date).getTime() > DAY);
  if (stale.length) out.push({ id: 'stale', tone: 'warn', title: `${stale.length} pending ${stale.length === 1 ? 'order has' : 'orders have'} waited over 24 hours`, body: 'Confirming these quickly usually keeps Cash on Delivery customers from changing their minds.' });

  // 3. Revenue trend
  const s = revenueSeries(orders, 14).map((p) => p.value);
  const last7 = s.slice(7).reduce((a, b) => a + b, 0);
  const prev7 = s.slice(0, 7).reduce((a, b) => a + b, 0);
  if (prev7 > 0) {
    const pct = Math.round(((last7 - prev7) / prev7) * 100);
    out.push({ id: 'trend', tone: pct >= 0 ? 'good' : 'idea', title: pct >= 0 ? `Sales are up ${pct}% on last week` : `Sales are down ${Math.abs(pct)}% on last week`, body: `${money(last7)} in the last 7 days against ${money(prev7)} the week before.` });
  }

  // 4. Best category
  const byCat = new Map<string, number>();
  const byId = new Map(products.map((p) => [p.id, p]));
  for (const o of orders.filter(live)) for (const l of o.items) { const c = byId.get(l.productId)?.category; if (c) byCat.set(c, (byCat.get(c) ?? 0) + l.qty * l.unitPrice); }
  const best = [...byCat.entries()].sort((a, b) => b[1] - a[1])[0];
  if (best) out.push({ id: 'cat', tone: 'good', title: `${best[0]} brings in the most revenue`, body: `${money(best[1])} so far. Featuring it on the home page or in a bundle is a safe bet.` });

  // 5. Slow movers with lots of stock
  const slow = products.filter((p) => p.stock >= 20 && !units.get(p.id) && !p.discount).slice(0, 2);
  for (const p of slow) out.push({ id: `slow-${p.id}`, tone: 'idea', title: `${p.name} has not sold in 30 days`, body: `${p.stock} in stock. A 10% offer or a spot on the home page could get it moving.` });

  return out;
}

/** Tiny question answering over the shop's own numbers. */
export function askData(q: string, products: Product[], orders: Order[]): string {
  const s = q.toLowerCase();
  const units = unitsSold(orders, 30);
  const byId = new Map(products.map((p) => [p.id, p]));

  if (/low|stock|restock|running out|inventory/.test(s)) {
    const low = products.filter((p) => p.stock <= 8).sort((a, b) => a.stock - b.stock);
    return low.length ? `Low on stock: ${low.map((p) => `${p.name} (${p.stock})`).join(', ')}.` : 'Nothing is running low right now.';
  }
  if (/top|best|sell|popular/.test(s)) {
    const top = [...units.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, n]) => `${byId.get(id)?.name ?? id} (${n})`);
    return top.length ? `Best sellers in the last 30 days: ${top.join(', ')}.` : 'No sales in the last 30 days yet.';
  }
  if (/pending|waiting|unconfirmed/.test(s)) {
    const n = orders.filter((o) => o.status === 'Pending').length;
    return `${n} pending ${n === 1 ? 'order' : 'orders'}.`;
  }
  if (/revenue|sales|earn|income|money|week|today/.test(s)) {
    const ser = revenueSeries(orders, 14);
    const today = ser[ser.length - 1].value;
    const w = ser.slice(7).reduce((a, p) => a + p.value, 0);
    const next = forecast(ser.map((p) => p.value), 7).reduce((a, b) => a + b, 0);
    return `Today: ${money(today)}. Last 7 days: ${money(w)}. If the current trend holds, the next 7 days come to about ${money(next)}.`;
  }
  if (/categor/.test(s)) {
    const ins = buildInsights(products, orders).find((i) => i.id === 'cat');
    return ins ? `${ins.title}. ${ins.body}` : 'No category data yet.';
  }
  return 'Try asking: what is low on stock, what are my best sellers, how are sales this week, or how many orders are pending.';
}

const OPENERS: Record<string, string> = {
  Muesli: 'a loose, no-bake blend of oats, nuts, seeds and dried fruit',
  Granola: 'oven-baked clusters with a golden crunch',
  'Overnight Oats': 'an oats mix made for chilling overnight in milk or yogurt',
  Nuts: 'a pantry favourite for snacking, baking and toppings',
  Seeds: 'small seeds that add texture and are easy to stir into almost anything',
  'Dried Fruits': 'naturally sweet dried fruit, chewy and ready to eat',
};
const USES: Record<string, string> = {
  Muesli: 'Spoon it over milk or yogurt.',
  Granola: 'Lovely over yogurt, or by the handful.',
  'Overnight Oats': 'Mix with milk, chill overnight, eat in the morning.',
  Nuts: 'Good on their own or scattered over oats.',
  Seeds: 'Sprinkle over breakfast bowls, salads and smoothies.',
  'Dried Fruits': 'Eat plain, or chop into oats and baking.',
};

/** Rule-based copy draft for the product form. Always review and edit before saving. */
export function draftDescription(name: string, category: string, weight: string): string {
  const n = name.trim() || 'This product';
  return `${n} is ${OPENERS[category] ?? 'a wholesome pantry item'}. ${USES[category] ?? ''} Packed in ${weight || 'a handy'} pack.`.replace(/\s+/g, ' ').trim();
}
