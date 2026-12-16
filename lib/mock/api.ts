"use client";

// The mock "backend". Every function here is what a real API endpoint would do.
// When a FastAPI server replaces this, the screens keep calling these same functions.

import { advanceAmount, inr, approvedQuote, confirmedPaid, tripValue } from "../trip";
import type { Customer, Message, Payment, Quote, Stop, Style, Tier, TimelineEvent, Trip } from "../types";
import { DEMO_CUSTOMER_ID } from "./seed";
import { getDB, getSession, resetAll, setSession, update } from "./store";

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
const nowIso = () => new Date().toISOString();

const digits = (s: string) => s.replace(/\D/g, "").slice(-10);

function addEvent(t: Trip, text: string, by: TimelineEvent["by"]) {
  t.timeline.push({ id: uid("e"), at: nowIso(), text, by });
}

function addMessage(t: Trip, from: Message["from"], text: string) {
  t.messages.push({ id: uid("m"), from, text, at: nowIso() });
}

const findTrip = (db: { trips: Trip[] }, id: string) => db.trips.find((t) => t.id === id);

// ---------- session / role switch

// Switching view remembers who the customer was, so "Customer" returns to the same person.
export function viewAsVisitor() {
  setSession({ role: "visitor", customerId: getSession().customerId });
}
export function viewAsOwner() {
  setSession({ role: "owner", customerId: getSession().customerId });
}
export function viewAsCustomer(customerId?: string) {
  const wanted = customerId ?? getSession().customerId;
  const exists = getDB()?.customers.some((c) => c.id === wanted);
  setSession({ role: "customer", customerId: exists && wanted ? wanted : DEMO_CUSTOMER_ID });
}
export function resetDemo() {
  resetAll();
}

// ---------- customers

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  city?: string;
}

function upsertCustomer(db: { customers: Customer[] }, c: ContactInput): Customer {
  const existing = db.customers.find(
    (x) => (c.email && x.email.toLowerCase() === c.email.toLowerCase()) || (digits(c.phone) && digits(x.phone) === digits(c.phone)),
  );
  if (existing) return existing;
  const created: Customer = { id: uid("c"), name: c.name, phone: c.phone, email: c.email, city: c.city ?? "", createdAt: nowIso() };
  db.customers.push(created);
  return created;
}

// ---------- trips (customer side)

export interface TripRequest {
  origin: string;
  adults: number;
  children: number;
  styles: Style[];
  stops: Stop[];
  startDate: string;
  budget: string;
  notes: string;
  estimate: number;
}

/** Customer sends a trip request. A visitor's contact details create their account on the spot. */
export function createTripRequest(req: TripRequest, contact?: ContactInput): Trip | null {
  const db0 = getDB();
  if (!db0) return null;
  let created: Trip | null = null;
  update((db) => {
    const sess = getSession();
    let customer = sess.role === "customer" && sess.customerId ? db.customers.find((c) => c.id === sess.customerId) : undefined;
    if (!customer && contact) customer = upsertCustomer(db, contact);
    if (!customer) return;
    const next = Math.max(1000, ...db.trips.map((t) => Number(t.ref.replace("SH-", "")) || 0)) + 1;
    const trip: Trip = {
      id: uid("t"),
      ref: `SH-${next}`,
      customerId: customer.id,
      ...req,
      status: "enquiry",
      createdAt: nowIso(),
      quotes: [],
      payments: [],
      messages: [],
      timeline: [],
    };
    addEvent(trip, "Trip request received", "customer");
    if (req.notes.trim()) addMessage(trip, "customer", req.notes.trim());
    db.trips.unshift(trip);
    created = trip;
    setSession({ role: "customer", customerId: customer.id });
  });
  return created;
}

/** "Find my trip": a reference plus the phone or email used, no password. */
export function findMyTrip(ref: string, contact: string): Trip | null {
  const db = getDB();
  if (!db) return null;
  const t = db.trips.find((x) => x.ref.toLowerCase() === ref.trim().toLowerCase());
  const c = t && db.customers.find((x) => x.id === t.customerId);
  if (!t || !c) return null;
  const q = contact.trim().toLowerCase();
  const ok = (q.includes("@") && c.email.toLowerCase() === q) || (digits(q).length >= 6 && digits(c.phone) === digits(q));
  if (!ok) return null;
  setSession({ role: "customer", customerId: c.id });
  return t;
}

export function approveQuote(tripId: string, tier: Tier) {
  update((db) => {
    const t = findTrip(db, tripId);
    if (!t || t.status !== "quoted") return;
    t.approvedTier = tier;
    t.status = "approved";
    addEvent(t, `Customer approved the ${tier[0].toUpperCase() + tier.slice(1)} plan`, "customer");
  });
}

export function submitPayment(tripId: string, input: { kind: "advance" | "balance"; method: "upi" | "bank"; reference: string }) {
  update((db) => {
    const t = findTrip(db, tripId);
    if (!t) return;
    const total = tripValue(t);
    const advance = advanceAmount(total, db.settings.advancePct);
    // the balance is whatever is still unpaid, so changing the advance % later can never leave a gap
    const amount = input.kind === "advance" ? advance : Math.max(0, total - confirmedPaid(t));
    const p: Payment = { id: uid("p"), kind: input.kind, amount, method: input.method, reference: input.reference.trim(), status: "pending", at: nowIso() };
    t.payments.push(p);
    addEvent(t, `Customer reported ${input.kind === "advance" ? "the advance" : "the balance"} of ${inr(amount)} by ${input.method.toUpperCase()}`, "customer");
  });
}

// ---------- messages (both sides)

export function sendMessage(tripId: string, from: Message["from"], text: string) {
  if (!text.trim()) return;
  update((db) => {
    const t = findTrip(db, tripId);
    if (t) addMessage(t, from, text.trim());
  });
}

// ---------- owner side

export function sendQuotes(tripId: string, quotes: Quote[]) {
  update((db) => {
    const t = findTrip(db, tripId);
    if (!t) return;
    const resend = t.quotes.length > 0;
    t.quotes = quotes;
    if (t.status === "enquiry" || t.status === "quoted") t.status = "quoted";
    addEvent(t, resend ? "Plans updated and re-sent" : "Three plans sent: Economy, Comfort and Premium", "owner");
    const c = db.customers.find((x) => x.id === t.customerId);
    addMessage(t, "owner", `Hi ${c?.name.split(" ")[0] ?? "there"}, your ${resend ? "updated " : ""}plans are ready. Have a look and let me know which one you like.`);
  });
}

export function confirmPayment(tripId: string, paymentId: string) {
  update((db) => {
    const t = findTrip(db, tripId);
    const p = t?.payments.find((x) => x.id === paymentId);
    if (!t || !p || p.status === "confirmed") return;
    p.status = "confirmed";
    const paid = confirmedPaid(t);
    const total = approvedQuote(t)?.total ?? 0;
    if (total > 0 && paid >= total) {
      t.status = "confirmed";
      addEvent(t, `Balance of ${inr(p.amount)} confirmed. Booking confirmed`, "owner");
    } else {
      t.status = "advance_paid";
      addEvent(t, `Advance of ${inr(p.amount)} confirmed`, "owner");
    }
  });
}

export function recordPaymentManually(tripId: string, kind: "advance" | "balance") {
  const t = getDB()?.trips.find((x) => x.id === tripId);
  if (!t) return;
  submitPayment(tripId, { kind, method: "upi", reference: "Recorded by owner" });
  const fresh = getDB()?.trips.find((x) => x.id === tripId);
  const p = fresh?.payments[fresh.payments.length - 1];
  if (p) confirmPayment(tripId, p.id);
}

export function completeTrip(tripId: string) {
  update((db) => {
    const t = findTrip(db, tripId);
    if (!t) return;
    t.status = "completed";
    addEvent(t, "Trip marked as completed", "owner");
  });
}

export function cancelTrip(tripId: string, by: "customer" | "owner") {
  update((db) => {
    const t = findTrip(db, tripId);
    if (!t) return;
    t.status = "cancelled";
    addEvent(t, by === "owner" ? "Trip cancelled by Sharath" : "Customer cancelled the trip", by);
  });
}

export function saveSettings(s: { upiId: string; bankName: string; bankAccount: string; bankIfsc: string; advancePct: number }) {
  update((db) => {
    db.settings = s;
  });
}
