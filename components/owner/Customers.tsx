"use client";

import Link from "next/link";
import { useState } from "react";
import { useDB } from "@/lib/mock/store";
import { confirmedPaid, fmtDate, inr, tripTitle } from "@/lib/trip";

export default function Customers() {
  const db = useDB();
  const [q, setQ] = useState("");
  if (!db) return <div className="h-96" />;

  const rows = db.customers
    .map((c) => {
      const trips = db.trips.filter((t) => t.customerId === c.id);
      return { c, trips, spent: trips.reduce((a, t) => a + confirmedPaid(t), 0), last: trips[0] };
    })
    .filter((r) => r.trips.length > 0 || !q)
    .filter((r) => `${r.c.name} ${r.c.city} ${r.c.phone} ${r.c.email}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.spent - a.spent);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Customers</h1>
          <p className="mt-1 text-sm text-muted">{db.customers.length} customers, biggest spenders first.</p>
        </div>
        <input className="input md:!w-64" placeholder="Search name, city or phone" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {/* phone: one card per customer */}
      <div className="mt-5 space-y-3 md:hidden">
        {rows.map(({ c, trips, spent, last }) => (
          <div key={c.id} className="rounded-2xl bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">{c.name}</div>
                <div className="text-xs text-muted">{c.city || "—"} · {c.phone}</div>
              </div>
              <div className="text-right">
                <div className="font-display text-lg font-semibold text-brand-800">{spent ? inr(spent) : "—"}</div>
                <div className="text-xs text-muted">{trips.length} trip{trips.length === 1 ? "" : "s"}</div>
              </div>
            </div>
            {last && <Link href={`/owner/trips/trip/?id=${last.id}`} className="mt-3 block text-sm text-brand-600">{tripTitle(last)} · {fmtDate(last.startDate)} →</Link>}
          </div>
        ))}
        {rows.length === 0 && <div className="rounded-2xl bg-white p-8 text-center text-sm text-muted">No customers match.</div>}
      </div>

      <div className="mt-5 hidden overflow-x-auto rounded-2xl bg-white md:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-5 py-3 font-semibold">Customer</th>
              <th className="px-3 py-3 font-semibold">City</th>
              <th className="px-3 py-3 font-semibold">Contact</th>
              <th className="px-3 py-3 text-right font-semibold">Trips</th>
              <th className="px-3 py-3 text-right font-semibold">Paid so far</th>
              <th className="px-5 py-3 font-semibold">Latest trip</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, trips, spent, last }) => (
              <tr key={c.id} className="border-b border-line/60 last:border-0 hover:bg-paper/70">
                <td className="px-5 py-3 font-semibold">{c.name}</td>
                <td className="px-3 py-3 text-muted">{c.city || "—"}</td>
                <td className="px-3 py-3 text-xs text-muted"><div>{c.phone}</div><div>{c.email}</div></td>
                <td className="px-3 py-3 text-right tabular-nums">{trips.length}</td>
                <td className="px-3 py-3 text-right tabular-nums">{spent ? inr(spent) : "—"}</td>
                <td className="px-5 py-3">{last ? <Link href={`/owner/trips/trip/?id=${last.id}`} className="text-brand-600 hover:underline">{tripTitle(last)} · {fmtDate(last.startDate)}</Link> : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-10 text-center text-sm text-muted">No customers match.</div>}
      </div>
    </div>
  );
}
