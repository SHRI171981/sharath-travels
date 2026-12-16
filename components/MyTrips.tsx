"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { bySlug } from "@/lib/destinations";
import { findMyTrip, viewAsCustomer } from "@/lib/mock/api";
import { DEMO_CUSTOMER_ID } from "@/lib/mock/seed";
import { useDB, useSession } from "@/lib/mock/store";
import { fmtDate, inr, isLive, nextStepForCustomer, totalNights, tripTitle, tripValue } from "@/lib/trip";
import StatusBadge from "./StatusBadge";

export default function MyTrips() {
  const db = useDB();
  const session = useSession();
  const router = useRouter();
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  const [err, setErr] = useState("");

  if (!db) return <div className="h-64" />;

  const customer = session.role === "customer" ? db.customers.find((c) => c.id === session.customerId) : undefined;

  if (!customer) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="card p-7">
          <h2 className="text-2xl font-semibold">Find your trip</h2>
          <p className="mt-2 text-sm text-muted">Enter your trip reference (like SH-1027) and the phone number or email you used. No password needed.</p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const t = findMyTrip(ref, contact);
              if (!t) return setErr("We couldn't find a trip with those details. Check the reference and the phone or email.");
              router.push(`/my-trips/trip/?id=${t.id}`);
            }}
          >
            <div><label className="label" htmlFor="ref">Trip reference</label><input id="ref" className="input" placeholder="SH-1027" value={ref} onChange={(e) => setRef(e.target.value)} /></div>
            <div><label className="label" htmlFor="contact">Phone or email</label><input id="contact" className="input" value={contact} onChange={(e) => setContact(e.target.value)} /></div>
            {err && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{err}</div>}
            <button className="btn btn-dark w-full" type="submit">Show my trip</button>
          </form>
        </div>
        <div className="mt-5 rounded-2xl border border-dashed border-line p-5 text-center text-sm text-muted">
          Looking around? <button className="font-semibold text-brand-600 hover:underline" onClick={() => { viewAsCustomer(DEMO_CUSTOMER_ID); }}>View as the demo customer</button> to see a full account, or <Link href="/plan/" className="font-semibold text-brand-600 hover:underline">plan a new trip</Link>.
        </div>
      </div>
    );
  }

  const mine = db.trips.filter((t) => t.customerId === customer.id);
  const live = mine.filter(isLive).sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  const past = mine.filter((t) => !isLive(t)).sort((a, b) => +new Date(b.startDate) - +new Date(a.startDate));

  const card = (t: (typeof mine)[number]) => {
    const d = bySlug(t.stops[0].destination)!;
    return (
      <Link key={t.id} href={`/my-trips/trip/?id=${t.id}`} className="card group flex flex-col gap-3 overflow-hidden p-3 transition sm:flex-row sm:gap-4 hover:shadow-xl hover:shadow-brand-900/10">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-40">
          <Image src={d.imageSm} alt={d.name} fill sizes="160px" className="object-cover transition duration-500 group-hover:scale-105" />
        </div>
        <div className="min-w-0 flex-1 py-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-semibold">{tripTitle(t)}</h3>
            <StatusBadge status={t.status} />
          </div>
          <div className="mt-1 text-sm text-muted">{t.ref} · {fmtDate(t.startDate)} · {totalNights(t)} nights · {t.adults + t.children} traveller{t.adults + t.children > 1 ? "s" : ""}</div>
          {tripValue(t) > 0 && <div className="mt-1 text-sm font-semibold text-brand-700">{inr(tripValue(t))}</div>}
          <div className="mt-2 text-xs text-ink/70">{nextStepForCustomer(t)}</div>
        </div>
      </Link>
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-semibold md:text-5xl">Hi {customer.name.split(" ")[0]}</h1>
          <p className="mt-2 text-muted">All your trips in one place. Open one to see its plans, payments and messages.</p>
        </div>
        <Link href="/plan/" className="btn btn-primary">Plan another trip</Link>
      </div>

      {live.length > 0 && <h2 className="mt-10 mb-4 text-xl font-semibold">Current and upcoming</h2>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{live.map(card)}</div>

      {past.length > 0 && <h2 className="mt-10 mb-4 text-xl font-semibold">Past trips</h2>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{past.map(card)}</div>

      {mine.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-10 text-center text-muted">No trips yet. <Link href="/plan/" className="font-semibold text-brand-600">Plan your first one</Link>.</div>
      )}
    </div>
  );
}
