"use client";

import { useEffect, useRef, useState } from "react";
import { inr, inrShort } from "@/lib/trip";

// One series, one hue. Rounded data ends, thin recessive grid, labels on the few bars, hover for the exact number.
const BAR = "#145a69"; // brand-600
const BAR_DIM = "#9fcbd2"; // brand-200
const GRID = "#e7e1d4";
const TEXT = "#5d6e73";

export function RevenueChart({ data }: { data: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  // draw at the real width so the text is the same size on a phone and on a laptop
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(560);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = W < 420 ? 220 : 240;
  const pad = { l: 44, r: 8, t: 20, b: 28 };
  const max = Math.max(1, ...data.map((d) => d.value));
  // round the axis max up to a tidy number
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / step) * step;
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const bw = Math.min(54, (iw / data.length) * 0.6);
  const ticks = [0, 0.5, 1].map((f) => f * top);

  return (
    <div ref={box} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block w-full" role="img" aria-label="Revenue received by month">
        {ticks.map((t) => {
          const y = pad.t + ih - (t / top) * ih;
          return (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y} y2={y} stroke={GRID} strokeWidth={1} />
              <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize={11} fill={TEXT}>{t === 0 ? "0" : inrShort(t)}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const slot = iw / data.length;
          const x = pad.l + slot * i + (slot - bw) / 2;
          const h = Math.max(2, (d.value / top) * ih);
          const y = pad.t + ih - h;
          const on = hover === i;
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={pad.l + slot * i} y={pad.t} width={slot} height={ih} fill="transparent" />
              <path
                d={`M${x},${y + h} V${y + 4} Q${x},${y} ${x + 4},${y} H${x + bw - 4} Q${x + bw},${y} ${x + bw},${y + 4} V${y + h} Z`}
                fill={hover === null || on ? BAR : BAR_DIM}
              />
              <text x={x + bw / 2} y={y - 6} textAnchor="middle" fontSize={11} fontWeight={600} fill="#17262b">{inrShort(d.value)}</text>
              <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize={11} fill={TEXT}>{d.label}</text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute right-2 top-0 rounded-lg bg-brand-900 px-3 py-1.5 text-xs text-white shadow-lg">
          <span className="text-brand-200">{data[hover].label}</span> · <strong>{inr(data[hover].value)}</strong>
        </div>
      )}
    </div>
  );
}

export function FunnelChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-sm" title={`${d.label}: ${d.value}`}>
          <span className="text-muted">{d.label}</span>
          <div className="h-3 rounded-full bg-brand-50">
            <div className="h-3 rounded-full" style={{ width: `${Math.max(3, (d.value / max) * 100)}%`, background: BAR }} />
          </div>
          <span className="text-right font-semibold tabular-nums">{d.value}</span>
        </li>
      ))}
    </ul>
  );
}
