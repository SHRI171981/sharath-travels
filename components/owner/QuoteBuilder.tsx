"use client";

import { useState } from "react";
import { tierBlurb, tierLabels } from "@/lib/destinations";
import { buildQuotes, quoteTotal } from "@/lib/pricing";
import { sendQuotes } from "@/lib/mock/api";
import { inr } from "@/lib/trip";
import type { Quote, Trip } from "@/lib/types";

/** The owner edits three plans (line items and margin), then sends them to the customer. */
export default function QuoteBuilder({ trip }: { trip: Trip }) {
  const [quotes, setQuotes] = useState<Quote[]>(() =>
    (trip.quotes.length ? trip.quotes : buildQuotes(trip.stops, trip.adults, trip.children, trip.origin)).map((q) => ({ ...q, summary: q.summary || tierBlurb[q.tier] })),
  );
  const [sent, setSent] = useState(false);

  const patch = (i: number, fn: (q: Quote) => Quote) =>
    setQuotes((all) =>
      all.map((q, j) => {
        if (j !== i) return q;
        const n = fn(q);
        return { ...n, total: quoteTotal(n.lines, n.marginPct) };
      }),
    );

  return (
    <div>
      <div className="grid gap-4 min-[1750px]:grid-cols-3">
        {quotes.map((q, i) => {
          const cost = q.lines.reduce((a, l) => a + (l.amount || 0), 0);
          return (
            <div key={q.tier} className="rounded-2xl border border-line p-4">
              <div className="flex items-baseline justify-between">
                <div className="font-display text-lg font-semibold">{tierLabels[q.tier]}</div>
                <div className="font-display text-xl font-semibold text-brand-800">{inr(q.total)}</div>
              </div>
              <input className="input mt-2 !py-1.5 !text-xs" value={q.summary} onChange={(e) => patch(i, (x) => ({ ...x, summary: e.target.value }))} aria-label="Plan description" />
              <div className="mt-3 space-y-2">
                {q.lines.map((l, k) => (
                  <div key={k} className="flex gap-1.5">
                    <input className="input !py-1.5 !text-xs" value={l.label} onChange={(e) => patch(i, (x) => ({ ...x, lines: x.lines.map((y, z) => (z === k ? { ...y, label: e.target.value } : y)) }))} aria-label="Line item" />
                    <input className="input !w-24 !py-1.5 !text-right !text-xs" inputMode="numeric" value={l.amount || ""} onChange={(e) => patch(i, (x) => ({ ...x, lines: x.lines.map((y, z) => (z === k ? { ...y, amount: Number(e.target.value.replace(/\D/g, "")) } : y)) }))} aria-label="Amount" />
                    <button type="button" className="px-1 text-muted hover:text-rose-600" aria-label="Remove line" onClick={() => patch(i, (x) => ({ ...x, lines: x.lines.filter((_, z) => z !== k) }))}>✕</button>
                  </div>
                ))}
              </div>
              <button type="button" className="mt-2 text-xs font-semibold text-brand-600 hover:underline" onClick={() => patch(i, (x) => ({ ...x, lines: [...x.lines, { label: "Extra", amount: 0 }] }))}>+ Add a line</button>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                <span>Cost {inr(cost)}</span>
                <label className="flex items-center gap-1.5">Margin
                  <input className="input !w-14 !px-2 !py-1 !text-right !text-xs" inputMode="numeric" value={q.marginPct} onChange={(e) => patch(i, (x) => ({ ...x, marginPct: Math.min(60, Number(e.target.value.replace(/\D/g, "")) || 0) }))} />%
                </label>
                <span className="font-semibold text-emerald-700">+{inr(q.total - cost)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          className="btn btn-primary"
          onClick={() => {
            sendQuotes(trip.id, quotes);
            setSent(true);
            setTimeout(() => setSent(false), 3000);
          }}
        >
          {trip.quotes.length ? "Update and re-send plans" : "Send three plans to customer"}
        </button>
        {sent && <span className="text-sm font-medium text-emerald-700">Sent. The customer sees them on their trip page.</span>}
      </div>
    </div>
  );
}
