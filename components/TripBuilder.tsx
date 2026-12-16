"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { bySlug, destinations, monthNames, styleLabels, transportLabels } from "@/lib/destinations";
import { estimateTrip } from "@/lib/pricing";
import { createTripRequest } from "@/lib/mock/api";
import { useDB, useSession } from "@/lib/mock/store";
import { inr } from "@/lib/trip";
import type { Stop, Style, Transport } from "@/lib/types";

const BUDGETS = ["Show me all three plans", "Under ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹2,00,000", "Above ₹2,00,000"];
const POPULAR = ["goa", "kerala", "ladakh", "udaipur", "andaman", "manali"];

function Stepper({ value, set, min = 0, max = 20 }: { value: number; set: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button type="button" className="h-9 w-9 text-lg text-brand-600 disabled:opacity-30" disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <span className="w-8 text-center text-sm font-semibold">{value}</span>
      <button type="button" className="h-9 w-9 text-lg text-brand-600 disabled:opacity-30" disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  );
}

function defaultStart(month: number | null) {
  const now = new Date();
  let y = now.getFullYear();
  let m = month ? month - 1 : now.getMonth() + 1;
  if (month && new Date(y, m, 1) < now) y += 1;
  if (!month && m > 11) { m = 0; y += 1; }
  const d = new Date(y, m, 10);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TripBuilder() {
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const db = useDB();
  const customer = db?.customers.find((c) => c.id === session.customerId);
  const isCustomer = session.role === "customer" && !!customer;

  const who = params.get("who");
  const monthParam = Number(params.get("month")) || null;
  const to = params.get("to");

  const [adults, setAdults] = useState(who === "solo" ? 1 : who === "friends" ? 4 : 2);
  const [children, setChildren] = useState(who === "family" ? 2 : 0);
  const [styles, setStyles] = useState<Style[]>([]);
  const [stops, setStops] = useState<Stop[]>(() => {
    const d = to ? bySlug(to) : undefined;
    return d ? [{ destination: d.slug, nights: d.suggestedNights, transportIn: "flight" }] : [];
  });
  const [startDate, setStartDate] = useState(() => defaultStart(monthParam));
  const [budget, setBudget] = useState(BUDGETS[0]);
  const [notes, setNotes] = useState("");
  const [contact, setContact] = useState({ name: "", phone: "", email: "", city: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const estimate = useMemo(() => estimateTrip(stops, adults, children), [stops, adults, children]);
  const nights = stops.reduce((a, s) => a + s.nights, 0);
  const available = destinations.filter((d) => !stops.some((s) => s.destination === d.slug));

  const addStop = (slug: string) => {
    const d = bySlug(slug);
    if (!d) return;
    setStops((s) => [...s, { destination: slug, nights: d.suggestedNights, transportIn: s.length === 0 ? "flight" : "cab" }]);
  };
  const patchStop = (i: number, patch: Partial<Stop>) => setStops((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const move = (i: number, dir: -1 | 1) =>
    setStops((s) => {
      const j = i + dir;
      if (j < 0 || j >= s.length) return s;
      const c = [...s];
      [c[i], c[j]] = [c[j], c[i]];
      return c;
    });

  const submit = () => {
    setError("");
    if (stops.length === 0) return setError("Add at least one place to your route.");
    if (!startDate) return setError("Pick roughly when you want to travel.");
    if (!isCustomer) {
      if (!contact.name.trim()) return setError("Please add your name so we know who to plan for.");
      if (contact.phone.replace(/\D/g, "").length < 10 && !contact.email.includes("@")) return setError("Add a 10-digit phone number or an email so we can reach you.");
    }
    setSending(true);
    const trip = createTripRequest(
      { adults, children, styles, stops, startDate, budget, notes, estimate },
      isCustomer ? undefined : contact,
    );
    if (!trip) {
      setSending(false);
      return setError("Something went wrong. Please try again.");
    }
    router.push(`/my-trips/trip/?id=${trip.id}&new=1`);
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {/* 1 travellers */}
        <section className="card p-6">
          <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">1</span><h2 className="text-xl font-semibold">Who&apos;s travelling?</h2></div>
          <div className="mt-5 flex flex-wrap gap-8">
            <div><div className="label">Adults</div><Stepper value={adults} set={setAdults} min={1} /></div>
            <div><div className="label">Children (under 12)</div><Stepper value={children} set={setChildren} /></div>
          </div>
          <div className="label mt-6">What&apos;s the trip about? (pick any)</div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(styleLabels) as Style[]).map((s) => (
              <button type="button" key={s} className="chip" data-on={styles.includes(s)} onClick={() => setStyles((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]))}>
                {styleLabels[s]}
              </button>
            ))}
          </div>
        </section>

        {/* 2 route */}
        <section className="card p-6">
          <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">2</span><h2 className="text-xl font-semibold">Build your route</h2></div>
          <p className="mt-1 text-sm text-muted">Add places in the order you&apos;d like to visit them, then choose nights and how you travel.</p>

          <div className="mt-5 space-y-3">
            {stops.map((s, i) => {
              const d = bySlug(s.destination)!;
              return (
                <div key={s.destination} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-paper p-3">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
                    <Image src={d.imageSm} alt="" fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-[8rem] flex-1">
                    <div className="text-xs font-semibold text-muted">Stop {i + 1}</div>
                    <div className="font-display text-lg font-semibold">{d.name}</div>
                  </div>
                  <div>
                    <div className="label">Nights</div>
                    <Stepper value={s.nights} set={(n) => patchStop(i, { nights: n })} min={1} max={14} />
                  </div>
                  <div>
                    <div className="label">{i === 0 ? "Reach it by" : "From previous stop"}</div>
                    <select className="input !w-36 !py-2" value={s.transportIn} onChange={(e) => patchStop(i, { transportIn: e.target.value as Transport })}>
                      {(Object.keys(transportLabels) as Transport[]).map((t) => <option key={t} value={t}>{transportLabels[t]}</option>)}
                    </select>
                  </div>
                  <div className="flex gap-1 text-muted">
                    <button type="button" aria-label="Move up" className="h-8 w-8 rounded-full hover:bg-white disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                    <button type="button" aria-label="Move down" className="h-8 w-8 rounded-full hover:bg-white disabled:opacity-30" disabled={i === stops.length - 1} onClick={() => move(i, 1)}>↓</button>
                    <button type="button" aria-label="Remove" className="h-8 w-8 rounded-full text-rose-600 hover:bg-white" onClick={() => setStops((x) => x.filter((_, j) => j !== i))}>✕</button>
                  </div>
                </div>
              );
            })}
            {stops.length === 0 && <div className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Your route is empty. Add your first place below.</div>}
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="add">Add a place</label>
            <select id="add" className="input" value="" onChange={(e) => e.target.value && addStop(e.target.value)}>
              <option value="">Choose a destination…</option>
              {available.map((d) => <option key={d.slug} value={d.slug}>{d.name}, {d.state}</option>)}
            </select>
            {stops.length === 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-xs text-muted self-center">Popular:</span>
                {POPULAR.map((p) => <button type="button" key={p} className="chip" onClick={() => addStop(p)}>{bySlug(p)?.name}</button>)}
              </div>
            )}
          </div>
        </section>

        {/* 3 when and budget */}
        <section className="card p-6">
          <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">3</span><h2 className="text-xl font-semibold">When and how much?</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="start">Roughly when do you start?</label>
              <input id="start" type="date" min={today} className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              {startDate && <div className="mt-1 text-xs text-muted">{monthNames[new Date(startDate).getMonth()]} {new Date(startDate).getFullYear()}. Flexible by a few days is fine.</div>}
            </div>
            <div>
              <label className="label" htmlFor="budget">Budget (optional)</label>
              <select id="budget" className="input" value={budget} onChange={(e) => setBudget(e.target.value)}>
                {BUDGETS.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="label" htmlFor="notes">Anything we should know? (optional)</label>
            <textarea id="notes" rows={3} className="input" placeholder="Food preferences, travelling with parents, an anniversary…" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </section>

        {/* 4 contact */}
        {!isCustomer && (
          <section className="card p-6">
            <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">4</span><h2 className="text-xl font-semibold">How do we reach you?</h2></div>
            <p className="mt-1 text-sm text-muted">This creates your trip page. There&apos;s no password: you can come back with your trip reference and phone number.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Name</label><input id="name" className="input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
              <div><label className="label" htmlFor="phone">Phone (WhatsApp)</label><input id="phone" className="input" inputMode="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
              <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
              <div><label className="label" htmlFor="city">City</label><input id="city" className="input" value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} /></div>
            </div>
          </section>
        )}
      </div>

      {/* summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-brand-900/5">
          <div className="bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-200">Your trip</div>
            <div className="mt-1 font-display text-2xl font-semibold leading-tight">
              {stops.length ? stops.map((s) => bySlug(s.destination)?.name).join(" → ") : "Start adding places"}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-5 text-sm">
            <div><dt className="text-muted">Travellers</dt><dd className="font-semibold">{adults} adult{adults > 1 ? "s" : ""}{children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}</dd></div>
            <div><dt className="text-muted">Nights</dt><dd className="font-semibold">{nights || "—"}</dd></div>
            <div><dt className="text-muted">Starts</dt><dd className="font-semibold">{startDate ? new Date(startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</dd></div>
            <div><dt className="text-muted">Plans you&apos;ll get</dt><dd className="font-semibold">3 options</dd></div>
          </dl>
          <div className="border-t border-line p-5">
            <div className="text-xs text-muted">Rough estimate, Economy level</div>
            <div className="font-display text-3xl font-semibold text-brand-800">{stops.length ? inr(estimate) : "—"}</div>
            <div className="mt-1 text-xs text-muted">Sample rates. Your three plans will have exact prices.</div>
          </div>
          <div className="space-y-3 border-t border-line p-5">
            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            {isCustomer && <div className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">Sending as {customer!.name}. It will appear in My trips.</div>}
            <button type="button" className="btn btn-primary w-full !py-3" onClick={submit} disabled={sending}>
              {sending ? "Sending…" : "Send my trip request"}
            </button>
            <p className="text-center text-xs text-muted">No payment now. You approve a plan first.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
