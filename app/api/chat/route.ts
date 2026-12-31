import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface Msg { role: 'user' | 'assistant'; content: string }
interface Item { name: string; category: string; weight: string; price: number; tags: string[] }

const SYSTEM = (items: Item[]) => `You are the shopping assistant for Nourish Nest by Bano, a small shop selling homemade breakfast blends (muesli, granola, overnight oats) and nuts, seeds and dried fruits.
Rules:
- Keep replies to 2 or 3 short sentences, warm and plain.
- Only recommend products from the catalogue below, using their exact names. Never invent products, prices or ingredients.
- Do not give medical, allergy or dietary advice. For those, tell the customer to message the shop on WhatsApp.
- If you do not know something (delivery times, stock, custom orders), say so and point them to WhatsApp.
Catalogue (JSON): ${JSON.stringify(items)}`;

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  // 501 tells the browser to fall back to the built-in recommender
  if (!key) return NextResponse.json({ error: 'not_configured' }, { status: 501 });

  let body: { messages?: Msg[]; catalog?: Item[] };
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'bad_json' }, { status: 400 }); }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'no_message' }, { status: 400 });
  }
  const catalog = (body.catalog ?? []).slice(0, 60).map((i) => ({
    name: String(i.name).slice(0, 80), category: String(i.category).slice(0, 40),
    weight: String(i.weight).slice(0, 20), price: Number(i.price), tags: (i.tags ?? []).slice(0, 8).map(String),
  }));

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
        max_tokens: 300,
        system: SYSTEM(catalog),
        messages,
      }),
    });
    if (!r.ok) return NextResponse.json({ error: 'upstream' }, { status: 502 });
    const data = await r.json();
    const text = (data.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('\n').trim();
    if (!text) return NextResponse.json({ error: 'empty' }, { status: 502 });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json({ error: 'network' }, { status: 502 });
  }
}
