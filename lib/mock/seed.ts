import { addonsFor } from "../addons";
import { bySlug } from "../destinations";
import { origins } from "../geo";
import { buildQuotes, estimateTrip } from "../pricing";
import { approvedQuote, inr, totalNights } from "../trip";
import type { Customer, DB, Message, Payment, Stop, Style, Tier, TimelineEvent, Transport, Trip, TripStatus } from "../types";

export const DB_VERSION = 3;
export const DEMO_CUSTOMER_ID = "c-demo";

// Small seeded random generator so the demo data is the same shape on every reset.
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Aarav", "Diya", "Rohan", "Ananya", "Vikram", "Meera", "Arjun", "Kavya", "Rahul", "Sneha", "Karthik", "Pooja", "Aditya", "Neha", "Siddharth", "Ishita", "Manish", "Priya", "Nikhil", "Shruti", "Varun", "Divya", "Harsh", "Lakshmi", "Imran", "Tanvi", "Gaurav", "Swati"];
const LAST = ["Mehta", "Iyer", "Sharma", "Reddy", "Nair", "Gupta", "Rao", "Kulkarni", "Patel", "Menon", "Singh", "Bhat", "Joshi", "Shetty", "Das", "Khan", "Verma", "Pillai", "Desai", "Hegde"];
const CITIES = ["Bengaluru", "Mysuru", "Mumbai", "Delhi", "Hyderabad", "Chennai", "Pune", "Kolkata", "Kochi", "Ahmedabad"];

const ROUTES: { stops: [string, number][]; styles: Style[] }[] = [
  { stops: [["goa", 4]], styles: ["beaches", "friends"] },
  { stops: [["kerala", 3], ["munnar", 3]], styles: ["honeymoon", "hills"] },
  { stops: [["ladakh", 7]], styles: ["adventure", "friends"] },
  { stops: [["manali", 4], ["spiti", 5]], styles: ["adventure", "friends"] },
  { stops: [["udaipur", 3], ["jodhpur", 2], ["jaipur", 3]], styles: ["heritage", "family"] },
  { stops: [["andaman", 6]], styles: ["beaches", "honeymoon"] },
  { stops: [["kashmir", 5]], styles: ["honeymoon", "family"] },
  { stops: [["sikkim", 4], ["darjeeling", 3]], styles: ["hills", "family"] },
  { stops: [["hampi", 3], ["mysuru", 2]], styles: ["heritage", "friends"] },
  { stops: [["varanasi", 3]], styles: ["heritage", "solo"] },
  { stops: [["rishikesh", 3], ["manali", 4]], styles: ["adventure", "friends"] },
  { stops: [["kaziranga", 3]], styles: ["wildlife", "family"] },
  { stops: [["munnar", 3], ["kerala", 3], ["goa", 3]], styles: ["family", "beaches"] },
  { stops: [["jaipur", 3]], styles: ["heritage", "family"] },
  { stops: [["kashmir", 4], ["manali", 3]], styles: ["hills", "honeymoon"] },
  { stops: [["spiti", 6]], styles: ["adventure", "solo"] },
  { stops: [["ladakh", 6]], styles: ["adventure", "friends"] },
  { stops: [["munnar", 3], ["kerala", 3]], styles: ["honeymoon", "hills"] },
  { stops: [["jaipur", 3], ["udaipur", 3]], styles: ["heritage", "honeymoon"] },
];

const BUDGETS = ["Show me all three", "Show me all three", "Under ₹50,000", "₹50,000 – ₹1,00,000", "₹1,00,000 – ₹2,00,000", "Above ₹2,00,000"];

const CUSTOMER_NOTES = [
  "We prefer vegetarian food and a relaxed pace.",
  "Travelling with my parents, so no long treks please.",
  "Would like one special dinner for our anniversary.",
  "Flexible on dates by a few days.",
  "First time travelling to this region, please advise on the best season.",
  "",
  "",
];

const DAY = 86400000;

/** Pick a route whose places are all in season for the month the trip starts. */
function routeForMonth(startMs: number, pickFrom: <T>(a: T[]) => T) {
  const m = new Date(startMs).getMonth() + 1;
  const score = (rt: (typeof ROUTES)[number]) => rt.stops.filter(([slug]) => bySlug(slug)!.bestMonths.includes(m)).length / rt.stops.length;
  const best = Math.max(...ROUTES.map(score));
  return pickFrom(ROUTES.filter((rt) => score(rt) === best));
}

export function seed(): DB {
  const now = Date.now();
  const r = rng(20261216);
  const pick = <T,>(arr: T[]) => arr[Math.floor(r() * arr.length)];
  const between = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  let idCounter = 0;
  const uid = (p: string) => `${p}-${(++idCounter).toString(36)}${Math.floor(r() * 1e4).toString(36)}`;
  const iso = (ms: number) => new Date(ms).toISOString();
  const dateOnly = (ms: number) => new Date(ms).toISOString().slice(0, 10);

  // customers
  const customers: Customer[] = [
    { id: DEMO_CUSTOMER_ID, name: "Aarav Mehta", phone: "98450 10001", email: "aarav@example.com", city: "Bengaluru", createdAt: iso(now - 130 * DAY) },
  ];
  const used = new Set(["Aarav Mehta"]);
  while (customers.length < 28) {
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    if (used.has(name)) continue;
    used.add(name);
    customers.push({
      id: `c-${customers.length}`,
      name,
      phone: `9${between(1000, 9999)}${between(10000, 99999)}`.replace(/(\d{5})(\d{5})/, "$1 $2"),
      email: `${name.toLowerCase().replace(" ", ".")}@example.com`,
      city: pick(CITIES),
      createdAt: iso(now - between(5, 170) * DAY),
    });
  }

  const settings = { upiId: "sharath@upi", bankName: "Sharath Travels (sample)", bankAccount: "0000 0000 0000", bankIfsc: "SAMP0000001", advancePct: 30 };

  let refCounter = 1000;
  const trips: Trip[] = [];

  function makeTrip(opts: {
    customerId: string;
    route: (typeof ROUTES)[number];
    createdAgo: number; // days
    startInDays: number; // days from now (can be negative)
    status: TripStatus;
    adults: number;
    children: number;
    tier?: Tier;
  }): Trip {
    const { route, status } = opts;
    const createdMs = now - opts.createdAgo * DAY;
    const startMs = now + opts.startInDays * DAY;
    const stops: Stop[] = route.stops.map(([slug, nights], i) => ({
      destination: slug,
      nights,
      transportIn: (i === 0 ? pick<Transport>(["flight", "flight", "train"]) : pick<Transport>(["cab", "cab", "train"])) as Transport,
    }));
    const customer = customers.find((c) => c.id === opts.customerId)!;
    const first = customer.name.split(" ")[0];
    const origin = origins.find((o) => o.name === customer.city)?.id ?? "bengaluru";
    // some travellers add a nearby day trip or overnight to a stop
    for (const st of stops) {
      const pool = addonsFor(st.destination).filter((x) => x.nights <= 1);
      const chosen: string[] = [];
      if (r() < 0.45) chosen.push(pick(pool).id);
      if (r() < 0.15) {
        const more = pick(pool).id;
        if (!chosen.includes(more)) chosen.push(more);
      }
      if (chosen.length) st.addons = chosen;
    }
    const note = pick(CUSTOMER_NOTES);
    const trip: Trip = {
      id: uid("t"),
      ref: `SH-${++refCounter}`,
      customerId: opts.customerId,
      origin,
      adults: opts.adults,
      children: opts.children,
      styles: route.styles,
      stops,
      startDate: dateOnly(startMs),
      budget: pick(BUDGETS),
      notes: note,
      status,
      createdAt: iso(createdMs),
      estimate: estimateTrip(stops, opts.adults, opts.children, origin),
      quotes: [],
      payments: [],
      messages: [],
      timeline: [],
    };

    const ev = (ms: number, text: string, by: TimelineEvent["by"]) =>
      trip.timeline.push({ id: uid("e"), at: iso(Math.min(ms, now - 60000)), text, by });
    const msg = (ms: number, from: Message["from"], text: string) =>
      trip.messages.push({ id: uid("m"), from, text, at: iso(Math.min(ms, now - 60000)) });

    ev(createdMs, "Trip request received", "customer");
    if (note) msg(createdMs + 60000, "customer", note);

    if (status === "enquiry") return trip;

    // quotes go out within a day or two
    const quotedMs = createdMs + between(3, 30) * 3600000;
    trip.quotes = buildQuotes(stops, opts.adults, opts.children, origin).map((q) => ({
      ...q,
      summary: q.tier === "economy" ? "Smart stays, shared transfers" : q.tier === "comfort" ? "4-star stays, private cab" : "Boutique stays, private guide",
    }));
    ev(quotedMs, "Three plans sent: Economy, Comfort and Premium", "owner");
    msg(quotedMs + 120000, "owner", `Hi ${first}, your three plans are ready. Have a look and tell me which one you like. Happy to adjust anything.`);
    if (status === "quoted") return trip;

    if (status === "cancelled") {
      ev(quotedMs + between(2, 6) * DAY, "Customer cancelled the request", "customer");
      return trip;
    }

    // approval, advance, balance
    const tier: Tier = opts.tier ?? pick<Tier>(["economy", "comfort", "comfort", "comfort", "premium"]);
    trip.approvedTier = tier;
    const approvedMs = quotedMs + between(6, 48) * 3600000;
    ev(approvedMs, `Customer approved the ${tier[0].toUpperCase() + tier.slice(1)} plan`, "customer");
    msg(approvedMs + 60000, "customer", `We'll go with the ${tier} plan. How do we pay the advance?`);
    msg(approvedMs + 3600000, "owner", "Great choice. You can pay by UPI or bank transfer from the trip page. I'll confirm once it lands.");

    const total = approvedQuote(trip)!.total;
    const advance = Math.round((total * settings.advancePct) / 100 / 100) * 100;
    const advanceMs = approvedMs + between(4, 30) * 3600000;

    const mkPayment = (kind: Payment["kind"], amount: number, ms: number, status: Payment["status"]): Payment => ({
      id: uid("p"),
      kind,
      amount,
      method: r() < 0.8 ? "upi" : "bank",
      reference: `${between(100000, 999999)}${between(100000, 999999)}`,
      status,
      at: iso(Math.min(ms, now - 60000)),
    });

    if (status === "approved") {
      if (r() < 0.5) {
        trip.payments.push(mkPayment("advance", advance, now - between(1, 8) * 3600000, "pending"));
        ev(now - 4 * 3600000, `Customer reported an advance payment of ${inr(advance)}`, "customer");
      }
      return trip;
    }

    trip.payments.push(mkPayment("advance", advance, advanceMs, "confirmed"));
    ev(advanceMs, `Advance of ${inr(advance)} confirmed`, "owner");
    if (status === "advance_paid") return trip;

    const balanceMs = Math.min(startMs - between(5, 12) * DAY, now - 2 * 3600000);
    trip.payments.push(mkPayment("balance", total - advance, Math.max(balanceMs, advanceMs + DAY), "confirmed"));
    ev(Math.max(balanceMs, advanceMs + DAY), `Balance of ${inr(total - advance)} confirmed. Booking confirmed`, "owner");
    if (status === "confirmed") {
      msg(now - between(2, 60) * 3600000, "owner", "All set. Your vouchers are uploaded to the trip page, and I'll message you the driver's details a day before.");
      return trip;
    }

    // completed
    ev(startMs + totalNights(trip) * DAY, "Trip completed", "system");
    msg(startMs + (totalNights(trip) + 1) * DAY, "customer", "We had a wonderful time, thank you! Everything was smooth.");
    return trip;
  }

  // The demo customer has three trips in different stages, so "My trips" always looks real.
  trips.push(
    makeTrip({ customerId: DEMO_CUSTOMER_ID, route: ROUTES[2], createdAgo: 118, startInDays: -92, status: "completed", adults: 2, children: 0, tier: "comfort" }),
    makeTrip({ customerId: DEMO_CUSTOMER_ID, route: ROUTES[1], createdAgo: 26, startInDays: 19, status: "confirmed", adults: 2, children: 0, tier: "comfort" }),
    makeTrip({ customerId: DEMO_CUSTOMER_ID, route: ROUTES[4], createdAgo: 2, startInDays: 55, status: "quoted", adults: 2, children: 0 }),
  );

  // upcoming and in-pipeline trips for other customers
  const upcoming: { ago: number; start: number; status: TripStatus }[] = [
    { ago: 0, start: 40, status: "enquiry" }, { ago: 0, start: 52, status: "enquiry" }, { ago: 1, start: 33, status: "enquiry" },
    { ago: 1, start: 45, status: "quoted" }, { ago: 2, start: 38, status: "quoted" }, { ago: 3, start: 60, status: "quoted" },
    { ago: 4, start: 28, status: "quoted" }, { ago: 5, start: 31, status: "approved" }, { ago: 6, start: 26, status: "approved" },
    { ago: 8, start: 24, status: "advance_paid" }, { ago: 10, start: 21, status: "advance_paid" }, { ago: 12, start: 17, status: "advance_paid" },
    { ago: 15, start: 9, status: "confirmed" }, { ago: 18, start: 12, status: "confirmed" }, { ago: 20, start: 6, status: "confirmed" },
    { ago: 22, start: 4, status: "confirmed" }, { ago: 25, start: 15, status: "confirmed" }, { ago: 28, start: 30, status: "confirmed" },
  ];
  for (const u of upcoming) {
    trips.push(
      makeTrip({
        customerId: pick(customers.slice(1)).id,
        route: routeForMonth(now + u.start * DAY, pick),
        createdAgo: u.ago,
        startInDays: u.start,
        status: u.status,
        adults: pick([1, 2, 2, 2, 3, 4]),
        children: pick([0, 0, 0, 1, 2]),
      }),
    );
  }

  // history: six months of trips that already happened (feeds the revenue chart)
  for (let i = 0; i < 24; i++) {
    const startedAgo = between(6, 165);
    const status: TripStatus = r() < 0.86 ? "completed" : "cancelled";
    trips.push(
      makeTrip({
        customerId: pick(customers.slice(1)).id,
        route: routeForMonth(now - startedAgo * DAY, pick),
        createdAgo: startedAgo + between(14, 40),
        startInDays: -startedAgo,
        status,
        adults: pick([1, 2, 2, 2, 3, 4, 6]),
        children: pick([0, 0, 0, 1, 2]),
      }),
    );
  }

  // references run in date order (oldest SH-1001), then list newest first
  trips.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
  trips.forEach((t, i) => (t.ref = `SH-${1001 + i}`));
  trips.reverse();
  for (const t of trips) {
    t.timeline.sort((a, b) => +new Date(a.at) - +new Date(b.at));
    t.messages.sort((a, b) => +new Date(a.at) - +new Date(b.at));
  }

  // keep every referenced destination real
  for (const t of trips) for (const s of t.stops) if (!bySlug(s.destination)) throw new Error("unknown destination " + s.destination);

  return { version: DB_VERSION, seededAt: iso(now), customers, trips, settings };
}
