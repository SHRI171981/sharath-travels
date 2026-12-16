"use client";

import { useState } from "react";
import { tierBlurb, tierLabels } from "@/lib/destinations";
import { approveQuote } from "@/lib/mock/api";
import { inr } from "@/lib/trip";
import type { Quote, Trip } from "@/lib/types";

export default function QuoteCards({ trip, interactive }: { trip: Trip; interactive: boolean }) {
  const [open, setOpen] = useState<string | null>("comfort");
  const canApprove = interactive && trip.status === "quoted";
  const show = trip.status === "quoted" ? trip.quotes : trip.quotes.filter((q) => q.tier === trip.approvedTier);

  const card = (q: Quote) => {
    const best = q.tier === "comfort";
    const people = trip.adults + trip.children;
    return (
      <div key={q.tier} className={`relative flex flex-col rounded-2xl border bg-white p-5 ${best && canApprove ? "border-saffron-500 shadow-lg shadow-saffron-500/10" : "border-line"}`}>
        {best && canApprove && <span className="absolute -top-3 left-5 rounded-full bg-saffron-500 px-3 py-0.5 text-xs font-bold text-white">Most chosen</span>}
        <div className="font-display text-xl font-semibold">{tierLabels[q.tier]}</div>
        <p className="mt-1 min-h-10 text-xs text-muted">{q.summary || tierBlurb[q.tier]}</p>
        <div className="mt-4 font-display text-3xl font-semibold text-brand-800">{inr(q.total)}</div>
        <div className="text-xs text-muted">for {people} traveller{people > 1 ? "s" : ""} · about {inr(q.total / people)} each</div>

        <button type="button" className="mt-4 text-left text-xs font-semibold text-brand-600 hover:underline" onClick={() => setOpen(open === q.tier ? null : q.tier)}>
          {open === q.tier ? "Hide" : "See"} what&apos;s included
        </button>
        {open === q.tier && (
          <ul className="mt-2 space-y-1.5 text-xs">
            {q.lines.map((l) => (
              <li key={l.label} className="flex justify-between gap-3 text-ink/80"><span>{l.label}</span></li>
            ))}
          </ul>
        )}
        {canApprove && (
          <button type="button" className={`btn mt-5 w-full ${best ? "btn-primary" : "btn-dark"}`} onClick={() => approveQuote(trip.id, q.tier)}>
            Approve {tierLabels[q.tier]}
          </button>
        )}
      </div>
    );
  };

  return <div className={`grid gap-4 ${show.length > 1 ? "md:grid-cols-3" : ""}`}>{show.map(card)}</div>;
}
