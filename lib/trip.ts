import { addonById } from "./addons";
import { bySlug } from "./destinations";
import type { Customer, DB, Quote, Stop, Trip, TripStatus } from "./types";

export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

/** 12.4 lakh style short form for dashboard tiles. */
export function inrShort(n: number) {
  if (n >= 10000000) return "₹" + (n / 10000000).toFixed(2) + " Cr";
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1) + " L";
  if (n >= 1000) return "₹" + (n / 1000).toFixed(0) + "k";
  return "₹" + Math.round(n);
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days} d ago`;
  return fmtDate(iso);
}

export const statusLabel: Record<TripStatus, string> = {
  enquiry: "Request received",
  quoted: "Plans ready",
  approved: "Plan approved",
  advance_paid: "Advance paid",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

// Light-coloured pill classes for each status.
export const statusClass: Record<TripStatus, string> = {
  enquiry: "bg-amber-100 text-amber-800",
  quoted: "bg-sky-100 text-sky-800",
  approved: "bg-violet-100 text-violet-800",
  advance_paid: "bg-teal-100 text-teal-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-stone-200 text-stone-700",
  cancelled: "bg-rose-100 text-rose-700",
};

export const statusOrder: TripStatus[] = ["enquiry", "quoted", "approved", "advance_paid", "confirmed", "completed"];

export const tripTitle = (t: Trip) => {
  const names = t.stops.map((s) => bySlug(s.destination)?.name ?? s.destination);
  return names.length > 2 ? `${names[0]} + ${names.length - 1} more` : names.join(" & ");
};

/** Nights at a stop, including any extra nights from its add-ons (for example a Nubra overnight). */
export const stopNights = (s: Stop) => s.nights + (s.addons ?? []).reduce((a, id) => a + (addonById(id)?.nights ?? 0), 0);

export const totalNights = (t: Trip) => t.stops.reduce((a, s) => a + stopNights(s), 0);

export const approvedQuote = (t: Trip): Quote | undefined => t.quotes.find((q) => q.tier === t.approvedTier);

export const confirmedPaid = (t: Trip) => t.payments.filter((p) => p.status === "confirmed").reduce((a, p) => a + p.amount, 0);

export const pendingPaid = (t: Trip) => t.payments.filter((p) => p.status === "pending").reduce((a, p) => a + p.amount, 0);

export const tripValue = (t: Trip) => approvedQuote(t)?.total ?? 0;

export const outstanding = (t: Trip) => Math.max(0, tripValue(t) - confirmedPaid(t));

export const customerOf = (db: DB, t: Trip): Customer | undefined => db.customers.find((c) => c.id === t.customerId);

export const endDate = (t: Trip) => {
  const d = new Date(t.startDate);
  d.setDate(d.getDate() + totalNights(t));
  return d.toISOString().slice(0, 10);
};

export const isLive = (t: Trip) => t.status !== "completed" && t.status !== "cancelled";

/** What the customer should do next, in plain words. */
export function nextStepForCustomer(t: Trip): string {
  switch (t.status) {
    case "enquiry":
      return "We're building three plans for you. You'll see them here, usually within a day.";
    case "quoted":
      return "Your three plans are ready. Compare them and approve the one you like.";
    case "approved":
      return t.payments.some((p) => p.status === "pending")
        ? "We're confirming your payment. This usually takes a few hours."
        : "Pay the advance to lock in your dates.";
    case "advance_paid":
      return "Your trip is booked. The balance is due before you travel.";
    case "confirmed":
      return "All paid. You're set to travel. Print your itinerary below.";
    case "completed":
      return "Hope it was wonderful. We'd love to plan the next one.";
    case "cancelled":
      return "This trip was cancelled.";
  }
}

/** The advance is a percentage of the approved total, rounded to the nearest 100. */
export const advanceAmount = (total: number, pct: number) => Math.round((total * pct) / 100 / 100) * 100;

/** Start and end date of each stop in a trip, for the itinerary. */
export function stopDates(t: Trip) {
  const out: { start: Date; end: Date }[] = [];
  let cursor = new Date(t.startDate);
  for (const s of t.stops) {
    const start = new Date(cursor);
    cursor = new Date(cursor);
    cursor.setDate(cursor.getDate() + stopNights(s));
    out.push({ start, end: new Date(cursor) });
  }
  return out;
}
