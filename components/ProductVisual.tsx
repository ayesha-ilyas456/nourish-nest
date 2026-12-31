import type { Product } from '@/lib/types';

/**
 * Drawn jar illustration used when a product has no photo yet.
 * Deterministic per product (same id => same jar) so it never flickers between renders.
 * Add a real photo URL to a product in the dashboard and it replaces this automatically.
 */

const PALETTE = ['#d9ab78', '#7e703f', '#ba511f', '#5a2c12', '#e7b06e'];

type Kind = 'flake' | 'cluster' | 'nut' | 'seed' | 'fruit';
const STYLE: Record<string, { kind: Kind; colors: string[]; bg: string }> = {
  Muesli: { kind: 'flake', colors: ['#e7b06e', '#d9ab78', '#7e703f', '#ba511f'], bg: '#f8eee0' },
  Granola: { kind: 'cluster', colors: ['#d9ab78', '#e7b06e', '#ba511f', '#7e703f'], bg: '#fbf1e2' },
  'Overnight Oats': { kind: 'flake', colors: ['#f3dfc1', '#e7b06e', '#ba511f', '#7e703f'], bg: '#f7eee3' },
  Nuts: { kind: 'nut', colors: ['#d9ab78', '#c98f55', '#e7b06e', '#8a5a2b'], bg: '#f8eee0' },
  Seeds: { kind: 'seed', colors: ['#7e703f', '#5a2c12', '#d9ab78', '#e7b06e'], bg: '#f4ecdc' },
  'Dried Fruits': { kind: 'fruit', colors: ['#ba511f', '#5a2c12', '#e7b06e', '#7e703f'], bg: '#f9ece0' },
};

function rng(seed: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return () => {
    h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
    return (h % 100000) / 100000;
  };
}
const f = (n: number) => n.toFixed(1);

export default function ProductVisual({ product, className = '' }: { product: Pick<Product, 'id' | 'name' | 'category' | 'weight' | 'images'>; className?: string }) {
  const url = product.images?.[0];
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={product.name} className={`h-full w-full object-cover ${className}`} loading="lazy" />;
  }

  const s = STYLE[product.category] ?? { kind: 'flake' as Kind, colors: PALETTE, bg: '#f8eee0' };
  const rand = rng(product.id + product.name);
  const bits = Array.from({ length: 70 }, () => {
    const x = 78 + rand() * 144;
    const y = 150 + rand() * 190;
    return { x, y, r: rand() * 360, c: s.colors[Math.floor(rand() * s.colors.length)], k: rand() };
  });
  const lidTone = ['#ba511f', '#7e703f', '#5a2c12'][Math.floor(rand() * 3)];

  return (
    <svg viewBox="0 0 300 400" role="img" aria-label={product.name} className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <rect width="300" height="400" fill={s.bg} />
      <circle cx="150" cy="215" r="128" fill="#fff" opacity=".55" />
      <ellipse cx="150" cy="362" rx="92" ry="10" fill="#5a2c12" opacity=".12" />
      <defs>
        <clipPath id={`jar-${product.id}`}>
          <rect x="68" y="102" width="164" height="252" rx="34" />
        </clipPath>
      </defs>
      <g clipPath={`url(#jar-${product.id})`}>
        <rect x="68" y="102" width="164" height="252" fill="#ffffff" opacity=".75" />
        <rect x="68" y="142" width="164" height="212" fill={s.colors[0]} opacity=".28" />
        {bits.map((b, i) => {
          const t = `translate(${f(b.x)} ${f(b.y)}) rotate(${f(b.r)})`;
          switch (s.kind) {
            case 'cluster': return <rect key={i} transform={t} x={-7} y={-5} width={10 + b.k * 9} height={8 + b.k * 6} rx={4} fill={b.c} />;
            case 'nut': return <path key={i} transform={t} d="M-9 0 C-6 -8 6 -8 9 0 C6 8 -6 8 -9 0Z" fill={b.c} />;
            case 'seed': return <ellipse key={i} transform={t} rx={2.6 + b.k * 1.4} ry={1.5 + b.k} fill={b.c} />;
            case 'fruit': return <ellipse key={i} transform={t} rx={7 + b.k * 5} ry={5 + b.k * 4} fill={b.c} />;
            default: return b.k > .72
              ? <circle key={i} cx={b.x} cy={b.y} r={3 + b.k * 2} fill={b.c} />
              : <ellipse key={i} transform={t} rx={7 + b.k * 3} ry={3.2 + b.k * 1.4} fill={b.c} />;
          }
        })}
        <path d="M84 120 C80 190 80 260 88 330" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".55" fill="none" />
      </g>
      <rect x="68" y="102" width="164" height="252" rx="34" fill="none" stroke="#5a2c12" strokeOpacity=".28" strokeWidth="2.5" />
      <rect x="92" y="66" width="116" height="40" rx="9" fill={lidTone} />
      <rect x="92" y="66" width="116" height="9" rx="4" fill="#fff" opacity=".18" />
      <rect x="96" y="196" width="108" height="86" rx="7" fill="#fffaf3" stroke="#5a2c12" strokeOpacity=".18" />
      <text x="150" y="226" textAnchor="middle" fontSize="12" fontWeight="600" fill="#5a2c12" fontFamily="Fraunces, Georgia, serif">Nourish Nest</text>
      <line x1="118" y1="236" x2="182" y2="236" stroke="#d9ab78" strokeWidth="1.5" />
      <text x="150" y="255" textAnchor="middle" fontSize="11.5" fill="#5a2c12" fontFamily="DM Sans, sans-serif">{product.category}</text>
      <text x="150" y="272" textAnchor="middle" fontSize="10.5" fill="#7e703f" fontFamily="DM Sans, sans-serif">{product.weight}</text>
    </svg>
  );
}
