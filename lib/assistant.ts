import type { Product } from './types';
import { finalPrice, inStock, money } from './pricing';
import { FREE_SHIPPING_FROM, SHIPPING_FEE } from './config';

export interface Reply {
  text: string;
  products: Product[];
}

interface Rule {
  re: RegExp;
  tags: string[];
  text: string;
}

// Keyword -> product tag rules. Tags live on each product in lib/data.ts
const RULES: Rule[] = [
  { re: /protein|gym|workout|energy|filling|full/, tags: ['protein'], text: 'For a more filling bowl, these nuts and seeds are the ones people stir into muesli and oats:' },
  { re: /crunch|crispy|crisp/, tags: ['crunchy'], text: 'If you like crunch, start with these:' },
  { re: /sweet|dessert|sugar|treat|dessert/, tags: ['sweet'], text: 'For something naturally sweet, I would pick:' },
  { re: /quick|fast|busy|lazy|overnight|no.?cook|morning|rush/, tags: ['quick'], text: 'For busy mornings, these need almost no effort:' },
  { re: /gift|hamper|present|eid|wedding|guest/, tags: ['gift'], text: 'These make easy gifts, and they pack well together:' },
  { re: /kid|child|school|lunch/, tags: ['kids'], text: 'These tend to go down well with kids:' },
  { re: /fib(re|er)|digest|oats|oat/, tags: ['fibre'], text: 'For a fibre-rich breakfast, try:' },
  { re: /snack|munch|trail/, tags: ['snack'], text: 'Good for snacking straight from the jar:' },
];

const norm = (s: string) => s.toLowerCase();

function top(products: Product[], tags: string[], limit = 3): Product[] {
  return products
    .filter(inStock)
    .map((p) => ({ p, score: tags.reduce((n, t) => n + (p.tags.includes(t) ? 1 : 0), 0) + (p.isBestSelling ? 0.4 : 0) }))
    .filter((x) => x.score >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Built-in recommender. Works offline, no API key needed. */
export function localReply(input: string, products: Product[]): Reply {
  const q = norm(input);

  if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q) && q.length < 25) {
    return { text: 'Assalam o alaikum! Tell me how you like your breakfast (quick, crunchy, sweet, filling) and I will suggest something from the shop.', products: [] };
  }
  if (/deliver|shipping|ship|courier|how long/.test(q)) {
    return { text: `Orders over ${money(FREE_SHIPPING_FROM)} ship free. Below that, delivery is ${money(SHIPPING_FEE)}. Exact delivery times are confirmed on WhatsApp when your order is placed.`, products: [] };
  }
  if (/pay|cod|cash|bank|transfer|easypaisa|jazz/.test(q)) {
    return { text: 'At checkout you can choose Cash on Delivery, Bank Transfer or Pay via WhatsApp. For bank transfer, the account details are shared on WhatsApp after you place the order.', products: [] };
  }
  if (/allerg|nut.?free|gluten|vegan|diabet/.test(q)) {
    return { text: 'Many of our products contain nuts, seeds or honey, and I cannot give dietary or medical advice. Please message us on WhatsApp with your exact requirement before ordering.', products: [] };
  }

  const priceMatch = q.match(/(?:under|below|less than|within|upto|up to)\s*(?:pkr|rs\.?)?\s*(\d{3,5})/);
  if (priceMatch || /budget|cheap|affordable|sale|discount|offer/.test(q)) {
    const cap = priceMatch ? Number(priceMatch[1]) : 1500;
    const picks = products.filter(inStock).filter((p) => finalPrice(p) <= cap).sort((a, b) => (b.isSale ? 1 : 0) - (a.isSale ? 1 : 0) || finalPrice(a) - finalPrice(b)).slice(0, 3);
    if (picks.length) return { text: `Here are good options at or under ${money(cap)}:`, products: picks };
    return { text: `Nothing is listed at or under ${money(cap)} right now. Try a slightly higher budget, or have a look at the Sale collection.`, products: [] };
  }

  const hits = RULES.filter((r) => r.re.test(q));
  if (hits.length) {
    const tags = hits.flatMap((r) => r.tags);
    const picks = top(products, tags);
    if (picks.length) return { text: hits[0].text, products: picks };
  }

  // name / category match
  const named = products.filter((p) => inStock(p) && (q.includes(norm(p.name).split(' ')[0]) || q.includes(norm(p.category))));
  if (named.length) return { text: 'These match what you asked about:', products: named.slice(0, 3) };

  return {
    text: 'I am not sure I caught that, but these are what people order most. You can also tell me what you are after: quick, crunchy, sweet, a gift, or a budget.',
    products: products.filter((p) => p.isBestSelling && inStock(p)).slice(0, 3),
  };
}
