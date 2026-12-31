'use client';

import React, { useMemo, useState } from 'react';
import { forecast, revenueSeries } from '@/lib/analytics';
import { money } from '@/lib/pricing';
import type { Order } from '@/lib/types';

const W = 680, H = 240, PL = 48, PR = 12, PT = 16, PB = 30;

/** Revenue for the last 14 days with a dashed 7-day trend projection. */
export default function SalesChart({ orders }: { orders: Order[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const { series, proj, max } = useMemo(() => {
    const series = revenueSeries(orders, 14);
    const proj = forecast(series.map((p) => p.value), 7);
    const max = Math.max(1000, ...series.map((p) => p.value), ...proj) * 1.12;
    return { series, proj, max };
  }, [orders]);

  const total = series.length + proj.length;
  const x = (i: number) => PL + (i / (total - 1)) * (W - PL - PR);
  const y = (v: number) => PT + (1 - v / max) * (H - PT - PB);

  const actual = series.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  const area = `${actual} L${x(series.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`;
  const dashed = [series[series.length - 1].value, ...proj].map((v, i) => `${i ? 'L' : 'M'}${x(series.length - 1 + i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = 3;

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PL) / (W - PL - PR)) * (total - 1));
    setHover(Math.max(0, Math.min(total - 1, i)));
  };

  const hv = hover === null ? null : hover < series.length ? { label: series[hover].label, value: series[hover].value, proj: false } : { label: `Projected, day +${hover - series.length + 1}`, value: proj[hover - series.length], proj: true };

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" onPointerMove={onMove} onPointerLeave={() => setHover(null)} role="img" aria-label="Revenue over the last 14 days with a 7 day projection">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} stroke="#eddfcc" />
            <text x={PL - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7e703f">{t >= 1000 ? `${Math.round(t / 1000)}k` : Math.round(t)}</text>
          </g>
        ))}
        <rect x={x(series.length - 1)} y={PT} width={x(total - 1) - x(series.length - 1)} height={H - PT - PB} fill="#f8eee0" opacity=".6" />
        <path d={area} fill="#e7b06e" opacity=".25" />
        <path d={actual} fill="none" stroke="#ba511f" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset="1" className="animate-draw" />
        <path d={dashed} fill="none" stroke="#7e703f" strokeWidth="2" strokeDasharray="5 5" />
        {series.map((p, i) => i % labelEvery === 0 && <text key={p.key} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#7e703f">{p.label}</text>)}
        <text x={x(series.length + 3)} y={H - 8} textAnchor="middle" fontSize="11" fill="#7e703f">next 7 days</text>
        {hover !== null && hv && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PT} y2={H - PB} stroke="#5a2c12" strokeOpacity=".25" />
            <circle cx={x(hover)} cy={y(hv.value)} r="5" fill={hv.proj ? '#7e703f' : '#ba511f'} stroke="#fff" strokeWidth="2" />
            <g transform={`translate(${Math.min(Math.max(x(hover) - 62, PL), W - PR - 124)} ${Math.max(PT, y(hv.value) - 54)})`}>
              <rect width="124" height="42" rx="8" fill="#5a2c12" />
              <text x="10" y="17" fontSize="11" fill="#e7b06e">{hv.label}</text>
              <text x="10" y="33" fontSize="13" fontWeight="600" fill="#fffaf3">{money(hv.value)}</text>
            </g>
          </g>
        )}
      </svg>
      <div className="mt-2 flex flex-wrap gap-5 text-xs text-bark/70">
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-rust" /> Revenue</span>
        <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-olive" /> Trend projection</span>
      </div>
    </div>
  );
}
