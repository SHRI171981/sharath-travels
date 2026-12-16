"use client";

import Link from "next/link";
import { useState } from "react";
import { bySlug } from "@/lib/destinations";
import { useDB } from "@/lib/mock/store";
import { confirmedPaid, customerOf, fmtDate, inr, tripTitle, tripValue } from "@/lib/trip";
import type { Trip, TripStatus } from "@/lib/types";
import StatusBadge from "../StatusBadge";

const tabs: { key: string; label: string; match: (t: Trip) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "new", label: "New requests", match: (t) => t.status === "enquiry" },
  { key: "waiting", label: "Waiting on customer", match: (t) => t.status === "quoted" },
  { key: "advance", label: "Awaiting advance", match: (t) => t.status === "approved" },
  { key: "booked", label: "Booked", match: (t) => t.status === "advance_paid" || t.status === "confirmed" },
  { key: "done", label: "Completed", match: (t) => t.status === "completed" },
  { key: "cancelled", label: "Cancelled", match: (t) => t.status === ("cancelled" as TripStatus) },
];

export default function OwnerTrips() {
  const db = useDB();
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  if (!db) return <div className="h-96" />;

  const active = tabs.find((t) => t.key === tab)!;
  const needle = q.trim().toLowerCase();
  const rows = db.trips.filter((t) => {
    if (!active.match(t)) return false;
    if (!needle) return true;
    const c = customerOf(db, t);
    const places = t.stops.map((s) => bySlug(s.destination)?.name ?? "").join(" ");
    return `${t.ref} ${c?.name} ${places}`.toLowerCase().includes(needle);
  });

  return (
    <div>
      <h1 className="text-3xl font-semibold md:text-4xl">Trips</h1>
      <p className="mt-1 text-sm text-muted">Every request, from first message to travelled.</p>

      <div className="-mx-4 mt-6 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
        {tabs.map((t) => (
          <button key={t.key} className="chip shrink-0 whitespace-nowrap" data-on={tab === t.key} onClick={() => setTab(t.key)}>
            {t.label} <span className={tab === t.key ? "text-white/70" : "text-muted"}>{db.trips.filter(t.match).length}</span>
          </button>
        ))}
        <input className="input hidden md:ml-auto md:block md:!w-64" placeholder="Search name, reference or place" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="mt-3 md:hidden">
        <input className="input" placeholder="Search name, reference or place" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {/* phone: one card per trip */}
      <div className="mt-4 space-y-3 md:hidden">
        {rows.map((t) => (
          <Link key={t.id} href={`/owner/trips/trip/?id=${t.id}`} className="block rounded-2xl bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-display text-lg font-semibold">{tripTitle(t)}</div>
                <div className="text-sm text-muted">{customerOf(db, t)?.name} · {t.ref}</div>
              </div>
              <StatusBadge status={t.status} owner />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <span>Starts {fmtDate(t.startDate)}</span>
              <span className="font-semibold text-ink">{tripValue(t) ? `${inr(confirmedPaid(t))} of ${inr(tripValue(t))}` : "No plan yet"}</span>
            </div>
          </Link>
        ))}
        {rows.length === 0 && <div className="rounded-2xl bg-white p-8 text-center text-sm text-muted">No trips match.</div>}
      </div>

      <div className="mt-5 hidden overflow-x-auto rounded-2xl bg-white md:block">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Ref</th>
              <th className="px-3 py-3 font-semibold">Customer</th>
              <th className="px-3 py-3 font-semibold">Trip</th>
              <th className="px-3 py-3 font-semibold">Starts</th>
              <th className="px-3 py-3 text-right font-semibold">Value</th>
              <th className="px-3 py-3 text-right font-semibold">Paid</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-b border-line/60 last:border-0 hover:bg-paper/70">
                <td className="px-5 py-3"><Link href={`/owner/trips/trip/?id=${t.id}`} className="font-semibold text-brand-600 hover:underline">{t.ref}</Link></td>
                <td className="px-3 py-3">{customerOf(db, t)?.name}</td>
                <td className="px-3 py-3 text-muted">{tripTitle(t)}</td>
                <td className="px-3 py-3 text-muted">{fmtDate(t.startDate)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{tripValue(t) ? inr(tripValue(t)) : "—"}</td>
                <td className="px-3 py-3 text-right tabular-nums">{confirmedPaid(t) ? inr(confirmedPaid(t)) : "—"}</td>
                <td className="px-5 py-3"><StatusBadge status={t.status} owner /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-10 text-center text-sm text-muted">No trips match.</div>}
      </div>
    </div>
  );
}
