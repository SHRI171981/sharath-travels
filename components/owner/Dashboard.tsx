"use client";

import Link from "next/link";
import { useState } from "react";
import { useDB } from "@/lib/mock/store";
import { confirmedPaid, customerOf, fmtDate, inr, inrShort, isLive, outstanding, timeAgo, tripTitle, tripValue } from "@/lib/trip";
import type { Trip } from "@/lib/types";
import StatusBadge from "../StatusBadge";
import { FunnelChart, RevenueChart } from "./Charts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Tile({ label, value, sub, tone = "" }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 last:col-span-2 sm:p-5 xl:last:col-span-1">
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div className={`mt-1.5 font-display text-2xl font-semibold sm:mt-2 sm:text-3xl ${tone || "text-brand-800"}`}>{value}</div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const db = useDB();
  const [now] = useState(() => Date.now());
  if (!db) return <div className="h-96" />;

  const trips = db.trips;
  const count = (s: Trip["status"]) => trips.filter((t) => t.status === s).length;

  const allPayments = trips.flatMap((t) => t.payments.map((p) => ({ ...p, trip: t })));
  const pending = allPayments.filter((p) => p.status === "pending");
  const received30 = allPayments.filter((p) => p.status === "confirmed" && now - +new Date(p.at) < 30 * 86400000).reduce((a, p) => a + p.amount, 0);
  const owed = trips.filter((t) => ["approved", "advance_paid", "confirmed"].includes(t.status)).reduce((a, t) => a + outstanding(t), 0);

  // revenue by month, last 6 months including this one
  const months: { label: string; value: number; key: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(new Date().getFullYear(), new Date().getMonth() - i, 1);
    months.push({ label: MONTHS[d.getMonth()], value: 0, key: `${d.getFullYear()}-${d.getMonth()}` });
  }
  for (const p of allPayments) {
    if (p.status !== "confirmed") continue;
    const d = new Date(p.at);
    const m = months.find((x) => x.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (m) m.value += p.amount;
  }
  const revenue6 = months.reduce((a, m) => a + m.value, 0);

  const funnel = [
    { label: "Requests", value: trips.filter((t) => t.status !== "cancelled").length },
    { label: "Plans sent", value: trips.filter((t) => t.quotes.length > 0 && t.status !== "cancelled").length },
    { label: "Approved", value: trips.filter((t) => t.approvedTier).length },
    { label: "Paid advance", value: trips.filter((t) => confirmedPaid(t) > 0).length },
    { label: "Travelled", value: count("completed") },
  ];

  // things that need the owner right now
  type Action = { key: string; trip: Trip; kind: string; detail: string; at: string };
  const actions: Action[] = [];
  for (const p of pending) actions.push({ key: p.id, trip: p.trip, kind: "Confirm payment", detail: `${inr(p.amount)} by ${p.method.toUpperCase()}, ref ${p.reference}`, at: p.at });
  for (const t of trips.filter((x) => x.status === "enquiry")) actions.push({ key: t.id, trip: t, kind: "Build quotes", detail: `${t.adults + t.children} traveller${t.adults + t.children > 1 ? "s" : ""}, starts ${fmtDate(t.startDate)}`, at: t.createdAt });
  for (const t of trips.filter(isLive)) {
    const last = t.messages[t.messages.length - 1];
    if (last && last.from === "customer" && t.status !== "enquiry") actions.push({ key: "m" + t.id, trip: t, kind: "Reply", detail: `"${last.text.slice(0, 70)}${last.text.length > 70 ? "…" : ""}"`, at: last.at });
  }
  actions.sort((a, b) => +new Date(b.at) - +new Date(a.at));

  const departures = trips
    .filter((t) => (t.status === "advance_paid" || t.status === "confirmed") && +new Date(t.startDate) >= now - 86400000)
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate))
    .slice(0, 5);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold sm:text-3xl md:text-4xl">Good to see you</h1>
          <p className="mt-1 text-sm text-muted">Here&apos;s where the business stands today.</p>
        </div>
        <Link href="/owner/trips/" className="btn btn-dark">Open all trips</Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <Tile label="New requests" value={String(count("enquiry"))} sub="Waiting for plans from you" tone={count("enquiry") ? "text-saffron-600" : ""} />
        <Tile label="Waiting on customers" value={String(count("quoted"))} sub="Plans sent, not approved yet" />
        <Tile label="Payments to confirm" value={String(pending.length)} sub={pending.length ? inr(pending.reduce((a, p) => a + p.amount, 0)) + " to check" : "All caught up"} tone={pending.length ? "text-saffron-600" : ""} />
        <Tile label="Received, last 30 days" value={inrShort(received30)} sub="Confirmed payments" />
        <Tile label="Still to collect" value={inrShort(owed)} sub="On approved and booked trips" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="min-w-0 rounded-2xl bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h2 className="text-xl font-semibold">Revenue received</h2>
            <span className="text-sm text-muted">Last 6 months · {inr(revenue6)}</span>
          </div>
          <div className="mt-4"><RevenueChart data={months} /></div>
        </section>
        <section className="min-w-0 rounded-2xl bg-white p-4 sm:p-6">
          <h2 className="text-xl font-semibold">From request to travelled</h2>
          <p className="mt-1 mb-5 text-sm text-muted">How many trips reached each stage.</p>
          <FunnelChart data={funnel} />
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <section className="min-w-0 rounded-2xl bg-white p-4 sm:p-6">
          <h2 className="text-xl font-semibold">Needs your action</h2>
          <p className="mt-1 mb-4 text-sm text-muted">{actions.length ? `${actions.length} things waiting` : "Nothing waiting. Nice."}</p>
          <ul className="divide-y divide-line">
            {actions.slice(0, 8).map((a) => (
              <li key={a.key}>
                <Link href={`/owner/trips/trip/?id=${a.trip.id}`} className="flex flex-col gap-1.5 py-3 hover:bg-paper/70 sm:flex-row sm:items-center sm:gap-4">
                  <span className={`w-fit shrink-0 rounded-full sm:w-32 px-2.5 py-1 text-center text-xs font-semibold ${a.kind === "Confirm payment" ? "bg-saffron-100 text-saffron-600" : a.kind === "Build quotes" ? "bg-sky-100 text-sky-800" : "bg-violet-100 text-violet-800"}`}>{a.kind}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{customerOf(db, a.trip)?.name} · {tripTitle(a.trip)}</div>
                    <div className="truncate text-xs text-muted">{a.detail}</div>
                  </div>
                  <span className="shrink-0 text-xs text-muted">{timeAgo(a.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="min-w-0 rounded-2xl bg-white p-4 sm:p-6">
          <h2 className="text-xl font-semibold">Upcoming departures</h2>
          <p className="mt-1 mb-4 text-sm text-muted">Booked trips, soonest first.</p>
          <ul className="space-y-3">
            {departures.length === 0 && <li className="text-sm text-muted">No departures coming up.</li>}
            {departures.map((t) => {
              const days = Math.max(0, Math.ceil((+new Date(t.startDate) - now) / 86400000));
              const bal = outstanding(t);
              return (
                <li key={t.id}>
                  <Link href={`/owner/trips/trip/?id=${t.id}`} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-paper/70">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-center leading-none">
                      <div><div className="font-display text-lg font-semibold text-brand-700">{days}</div><div className="text-[10px] text-muted">days</div></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">{tripTitle(t)}</div>
                      <div className="truncate text-xs text-muted">{customerOf(db, t)?.name} · {fmtDate(t.startDate)}</div>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={t.status} owner />
                      <div className="mt-1 text-xs text-muted">{bal > 0 ? `${inr(bal)} due` : `${inr(tripValue(t))} paid`}</div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
