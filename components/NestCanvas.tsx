'use client';

import { useEffect, useRef } from 'react';

/**
 * Hero animation: ingredient particles orbit a glowing core and link up like a
 * small knowledge graph; a few nodes are labelled with real products.
 * The pointer gently pushes particles away. Pauses off-screen and under
 * prefers-reduced-motion (draws one still frame).
 */
const COLORS = ['#d9ab78', '#7e703f', '#ba511f', '#5a2c12', '#e7b06e'];
const LABELS = ['oats', 'almonds', 'chia', 'figs', 'walnuts', 'dates', 'pumpkin seeds'];

interface Node { a: number; rx: number; ry: number; sp: number; size: number; c: string; label?: string; x: number; y: number; px: number; py: number; ph: number }

export default function NestCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0, raf = 0, visible = true, t = 0;
    let nodes: Node[] = [];
    const mouse = { x: -9999, y: -9999 };

    const build = () => {
      const base = Math.min(w, h) * 0.46;
      const n = w < 480 ? 44 : 72;
      nodes = Array.from({ length: n }, (_, i) => {
        const k = 0.34 + Math.random() * 0.66;
        return {
          a: Math.random() * Math.PI * 2,
          rx: base * k * (1 + (Math.random() - 0.5) * 0.18),
          ry: base * k * 0.78 * (1 + (Math.random() - 0.5) * 0.18),
          sp: (0.0016 + Math.random() * 0.0034) * (i % 2 ? 1 : -1) * (1.3 - k),
          size: 2 + Math.random() * 3.4,
          c: COLORS[Math.floor(Math.random() * COLORS.length)],
          label: i < LABELS.length ? LABELS[i] : undefined,
          x: 0, y: 0, px: 0, py: 0, ph: Math.random() * 6.28,
        };
      });
      nodes.forEach((p, i) => { if (p.label) p.size = 5 + (i % 3); });
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;

      // core glow (pulses slowly)
      const pulse = 1 + Math.sin(t * 0.03) * 0.06;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * 0.2 * pulse);
      g.addColorStop(0, 'rgba(231,176,110,.9)');
      g.addColorStop(0.55, 'rgba(231,176,110,.28)');
      g.addColorStop(1, 'rgba(231,176,110,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(w, h) * 0.2 * pulse, 0, 7); ctx.fill();
      ctx.fillStyle = '#ba511f';
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 7); ctx.fill();

      // positions
      for (const p of nodes) {
        const tx = cx + Math.cos(p.a) * p.rx + Math.sin(t * 0.01 + p.ph) * 3;
        const ty = cy + Math.sin(p.a) * p.ry + Math.cos(t * 0.012 + p.ph) * 3;
        const dx = tx + p.px - mouse.x, dy = ty + p.py - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 90) { const f = (90 - d) / 90; p.px += (dx / (d || 1)) * f * 3; p.py += (dy / (d || 1)) * f * 3; }
        p.px *= 0.92; p.py *= 0.92;
        p.x = tx + p.px; p.y = ty + p.py;
      }

      // links
      const maxD = w < 480 ? 70 : 92;
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxD) {
            ctx.strokeStyle = `rgba(126,112,63,${(1 - d / maxD) * 0.34})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        // faint spokes from labelled nodes to the core
        if (a.label) { ctx.strokeStyle = 'rgba(186,81,31,.18)'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(cx, cy); ctx.stroke(); }
      }

      // nodes + labels
      ctx.font = '500 12px "DM Sans", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      for (const p of nodes) {
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * 1.25, p.size * 0.85, p.a + Math.PI / 2, 0, 7); ctx.fill();
        if (p.label) {
          ctx.fillStyle = 'rgba(255,255,255,.92)';
          const tw = ctx.measureText(p.label).width;
          const lx = p.x + (p.x > cx ? 10 : -10 - tw);
          ctx.fillRect(lx - 5, p.y - 10, tw + 10, 20);
          ctx.fillStyle = '#5a2c12';
          ctx.fillText(p.label, lx, p.y + 0.5);
        }
      }
    };

    const tick = () => {
      t += 1;
      for (const p of nodes) p.a += p.sp;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf && !reduce && visible) raf = requestAnimationFrame(tick); };
    const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };

    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }); io.observe(cv);
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave);
    resize(); start();

    return () => { stop(); ro.disconnect(); io.disconnect(); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); };
  }, []);

  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden="true" />;
}
