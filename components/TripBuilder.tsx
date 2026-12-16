"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { addonsFor } from "@/lib/addons";
import { bySlug, destinations, monthNames, styleLabels, transportLabels } from "@/lib/destinations";
import { hoursLabel, kmLabel, originById, origins } from "@/lib/geo";
import { createTripRequest } from "@/lib/mock/api";
import { useDB, useSession } from "@/lib/mock/store";
import { estimateTrip, routeLegs, stopAddons } from "@/lib/pricing";
import { inr, stopNights } from "@/lib/trip";
import type { Stop, Style, Transport } from "@/lib/types";

const BUDGETS = ["Show me all three plans", "Under ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹2,00,000", "Above ₹2,00,000"];
const POPULAR = ["goa", "kerala", "ladakh", "udaipur", "andaman", "manali"];
const modeIcon: Record<Transport, string> = { flight: "✈", train: "🚆", bus: "🚌", cab: "🚗" };

function Stepper({ value, set, min = 0, max = 20 }: { value: number; set: (n: number) => void; min?: number; max?: number }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button type="button" aria-label="Fewer" className="h-10 w-10 text-lg text-brand-600 disabled:opacity-30" disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <span className="w-8 text-center text-sm font-semibold">{value}</span>
      <button type="button" aria-label="More" className="h-10 w-10 text-lg text-brand-600 disabled:opacity-30" disabled={value >= max} onClick={() => set(value + 1)}>+</button>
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

const StepTitle = ({ n, children }: { n: number; children: React.ReactNode }) => (
  <div className="flex items-center gap-3">
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">{n}</span>
    <h2 className="text-xl font-semibold">{children}</h2>
  </div>
);

/** One line between two stops: how far, how long and what it costs per person. */
function LegLine({ text, km, hours, cost, icon }: { text: string; km: number; hours: number; cost: number; icon: string }) {
  return (
    <div className="my-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 pl-3 text-xs text-muted">
      <span className="h-5 w-px bg-line" />
      <span>{icon} {text}</span>
      <span>{kmLabel(km)}</span>
      <span>{hoursLabel(hours)}</span>
      <span className="font-semibold text-ink/70">{inr(cost)} pp</span>
    </div>
  );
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

  const [origin, setOrigin] = useState(() => origins.find((o) => o.name === customer?.city)?.id ?? "bengaluru");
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

  const estimate = useMemo(() => estimateTrip(stops, adults, children, origin), [stops, adults, children, origin]);
  const legs = useMemo(() => routeLegs(origin, stops), [origin, stops]);
  const nights = stops.reduce((a, s) => a + stopNights(s), 0);
  const originName = originById(origin).name;
  const available = destinations.filter((d) => !stops.some((s) => s.destination === d.slug));
  const totalKm = legs.reduce((a, l) => a + l.km, 0);
  const addonCount = stops.reduce((a, s) => a + (s.addons?.length ?? 0), 0);
  const people = adults + children;

  const addStop = (slug: string) => {
    const d = bySlug(slug);
    if (!d) return;
    setStops((s) => [...s, { destination: slug, nights: d.suggestedNights, transportIn: s.length === 0 ? "flight" : "cab" }]);
  };
  const patchStop = (i: number, patch: Partial<Stop>) => setStops((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const toggleAddon = (i: number, id: string) =>
    setStops((s) =>
      s.map((x, j) => {
        if (j !== i) return x;
        const has = x.addons?.includes(id);
        return { ...x, addons: has ? x.addons!.filter((a) => a !== id) : [...(x.addons ?? []), id] };
      }),
    );
  const move = (i: number, dir: -1 | 1) =>
    setStops((s) => {
      const j = i + dir;
      if (j < 0 || j >= s.length) return s;
      const c = [...s];
      const modes = c.map((x) => x.transportIn); // modes stay with the position, so the first stop keeps its flight
      [c[i], c[j]] = [c[j], c[i]];
      return c.map((x, k) => ({ ...x, transportIn: modes[k] }));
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
    const trip = createTripRequest({ origin, adults, children, styles, stops, startDate, budget, notes, estimate }, isCustomer ? undefined : contact);
    if (!trip) {
      setSending(false);
      return setError("Something went wrong. Please try again.");
    }
    router.push(`/my-trips/trip/?id=${trip.id}&new=1`);
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid grid-cols-1 gap-6 pb-24 lg:grid-cols-[1fr_380px] lg:gap-8 lg:pb-0">
      <div className="min-w-0 space-y-6">
        {/* 1 travellers */}
        <section className="card p-4 sm:p-6">
          <StepTitle n={1}>Who&apos;s travelling?</StepTitle>
          <div className="mt-5 flex flex-wrap gap-6 sm:gap-8">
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
        <section className="card p-4 sm:p-6">
          <StepTitle n={2}>Build your route</StepTitle>
          <p className="mt-1 text-sm text-muted">Choose where you start, add places in the order you&apos;d like to visit them, then pick nights and how you travel.</p>

          <div className="mt-5 rounded-2xl border border-line bg-paper p-3 sm:p-4">
            <label className="label" htmlFor="origin">Starting from</label>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white">⌂</span>
              <select id="origin" className="input" value={origin} onChange={(e) => setOrigin(e.target.value)}>
                {origins.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-2">
            {stops.map((s, i) => {
              const d = bySlug(s.destination)!;
              const leg = legs[i];
              const menu = addonsFor(s.destination);
              const chosen = stopAddons(s);
              return (
                <div key={s.destination}>
                  {leg && <LegLine text={`${leg.from} → ${leg.to}`} km={leg.km} hours={leg.hours} cost={leg.cost} icon={modeIcon[leg.mode]} />}

                  <div className="rounded-2xl border border-line bg-paper p-3 sm:p-4">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl sm:w-24">
                        <Image src={d.imageSm} alt="" fill sizes="96px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-muted">Stop {i + 1}</div>
                        <div className="truncate font-display text-lg font-semibold">{d.name}</div>
                      </div>
                      <div className="flex shrink-0 text-muted">
                        <button type="button" aria-label="Move up" className="h-9 w-9 rounded-full hover:bg-white disabled:opacity-30" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                        <button type="button" aria-label="Move down" className="h-9 w-9 rounded-full hover:bg-white disabled:opacity-30" disabled={i === stops.length - 1} onClick={() => move(i, 1)}>↓</button>
                        <button type="button" aria-label="Remove" className="h-9 w-9 rounded-full text-rose-600 hover:bg-white" onClick={() => setStops((x) => x.filter((_, j) => j !== i).map((y, k) => (i === 0 && k === 0 ? { ...y, transportIn: x[0].transportIn } : y)))}>✕</button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end sm:gap-6">
                      <div>
                        <div className="label">Nights</div>
                        <Stepper value={s.nights} set={(n) => patchStop(i, { nights: n })} min={1} max={14} />
                        {stopNights(s) > s.nights && <div className="mt-1 text-[11px] text-muted">+{stopNights(s) - s.nights} from add-ons</div>}
                      </div>
                      <div>
                        <div className="label">{i === 0 ? `Reach it from ${originName} by` : "From previous stop by"}</div>
                        <select className="input !py-2" value={s.transportIn} onChange={(e) => patchStop(i, { transportIn: e.target.value as Transport })}>
                          {(Object.keys(transportLabels) as Transport[]).map((t) => <option key={t} value={t}>{modeIcon[t]} {transportLabels[t]}</option>)}
                        </select>
                      </div>
                    </div>

                    {/* nearby add-ons, like adding fries to a meal */}
                    {menu.length > 0 && (
                      <div className="mt-4 border-t border-line pt-4">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <div className="font-display text-base font-semibold">Make the most of {d.name}</div>
                          <div className="text-xs text-muted">{chosen.length ? `${chosen.length} added` : "Nearby add-ons, per person"}</div>
                        </div>
                        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                          {menu.map((a) => {
                            const on = s.addons?.includes(a.id);
                            return (
                              <div key={a.id} className={`flex flex-col rounded-xl border p-3 transition ${on ? "border-brand-500 bg-brand-50" : "border-line bg-white"}`}>
                                <div className="text-sm font-semibold leading-snug">{a.name}</div>
                                <div className="mt-0.5 text-xs text-muted">{a.blurb}</div>
                                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                                  <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-saffron-600">+{inr(a.cost)}</span>
                                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-ink/70">+{a.km} km</span>
                                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-ink/70">+{hoursLabel(a.hours)}</span>
                                  {a.nights > 0 && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-700">+{a.nights} night{a.nights > 1 ? "s" : ""}</span>}
                                </div>
                                <button type="button" className={`btn mt-3 !py-1.5 text-xs ${on ? "btn-dark" : "btn-ghost"}`} onClick={() => toggleAddon(i, a.id)}>
                                  {on ? "✓ Added" : "+ Add"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            {stops.length > 0 && legs.length > stops.length && (
              <LegLine text={`${legs[legs.length - 1].from} → ${legs[legs.length - 1].to} (back home)`} km={legs[legs.length - 1].km} hours={legs[legs.length - 1].hours} cost={legs[legs.length - 1].cost} icon={modeIcon[legs[legs.length - 1].mode]} />
            )}
            {stops.length === 0 && <div className="mt-3 rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">Your route is empty. Add your first place below.</div>}
          </div>

          <div className="mt-5">
            <label className="label" htmlFor="add">Add a place</label>
            <select id="add" className="input" value="" onChange={(e) => e.target.value && addStop(e.target.value)}>
              <option value="">Choose a destination…</option>
              {available.map((d) => <option key={d.slug} value={d.slug}>{d.name}, {d.state}</option>)}
            </select>
            {stops.length === 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="self-center text-xs text-muted">Popular:</span>
                {POPULAR.map((p) => <button type="button" key={p} className="chip" onClick={() => addStop(p)}>{bySlug(p)?.name}</button>)}
              </div>
            )}
          </div>
        </section>

        {/* 3 when and budget */}
        <section className="card p-4 sm:p-6">
          <StepTitle n={3}>When and how much?</StepTitle>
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
          <section className="card p-4 sm:p-6">
            <StepTitle n={4}>How do we reach you?</StepTitle>
            <p className="mt-1 text-sm text-muted">This creates your trip page. There&apos;s no password: you can come back with your trip reference and phone number.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Name</label><input id="name" className="input" autoComplete="name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} /></div>
              <div><label className="label" htmlFor="phone">Phone (WhatsApp)</label><input id="phone" className="input" inputMode="tel" autoComplete="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></div>
              <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" className="input" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></div>
              <div><label className="label" htmlFor="city">City</label><input id="city" className="input" autoComplete="address-level2" value={contact.city} onChange={(e) => setContact({ ...contact, city: e.target.value })} /></div>
            </div>
          </section>
        )}
      </div>

      {/* summary */}
      <aside id="summary" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-brand-900/5">
          <div className="bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white">
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-200">Your trip</div>
            <div className="mt-1 font-display text-2xl font-semibold leading-tight">
              {stops.length ? [originName, ...stops.map((s) => bySlug(s.destination)?.name), originName].join(" → ") : "Start adding places"}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 p-5 text-sm">
            <div><dt className="text-muted">Travellers</dt><dd className="font-semibold">{adults} adult{adults > 1 ? "s" : ""}{children ? `, ${children} child${children > 1 ? "ren" : ""}` : ""}</dd></div>
            <div><dt className="text-muted">Nights</dt><dd className="font-semibold">{nights || "—"}</dd></div>
            <div><dt className="text-muted">Starts</dt><dd className="font-semibold">{startDate ? new Date(startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}</dd></div>
            <div><dt className="text-muted">Distance</dt><dd className="font-semibold">{stops.length ? `${kmLabel(totalKm)} there and back` : "—"}</dd></div>
            {addonCount > 0 && <div className="col-span-2"><dt className="text-muted">Add-ons</dt><dd className="font-semibold">{addonCount} nearby experience{addonCount > 1 ? "s" : ""}</dd></div>}
          </dl>
          <div className="border-t border-line p-5">
            <div className="text-xs text-muted">Rough estimate for {people} traveller{people > 1 ? "s" : ""}, Economy level</div>
            <div className="font-display text-3xl font-semibold text-brand-800">{stops.length ? inr(estimate) : "—"}</div>
            <div className="mt-1 text-xs text-muted">Includes travel from {originName} and back. Sample rates; your three plans will have exact prices.</div>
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

      {/* phone: the estimate stays in view, tapping it jumps to the summary and send button */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-muted">Estimate, Economy level</div>
            <div className="font-display text-xl font-semibold leading-tight text-brand-800">{stops.length ? inr(estimate) : "—"}</div>
          </div>
          <a href="#summary" className="btn btn-primary">Review and send</a>
        </div>
      </div>
    </div>
  );
}
