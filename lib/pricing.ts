import { addonById, type Addon } from "./addons";
import { bySlug, tierMultiplier } from "./destinations";
import { destCoords, hillyPlaces, legBetween, originById, type Leg } from "./geo";
import type { Quote, Stop, Tier } from "./types";

const TIERS: Tier[] = ["economy", "comfort", "premium"];

export const people = (adults: number, children: number) => adults + children * 0.6;

const roundTo = (n: number, step = 100) => Math.round(n / step) * step;

/** The add-ons chosen for one stop. */
export const stopAddons = (s: Stop): Addon[] => (s.addons ?? []).map(addonById).filter((x): x is Addon => !!x);

/** Every leg of the trip: start city to the first stop, between stops, and home again by the way out. */
export function routeLegs(originId: string, stops: Stop[]): Leg[] {
  const o = originById(originId);
  const legs: Leg[] = [];
  let prevName: string = o.name;
  let prevSlug = "";
  let prev: { lat: number; lng: number } = o;
  for (const s of stops) {
    const d = bySlug(s.destination);
    const to = destCoords[s.destination];
    if (!d || !to) continue;
    legs.push(legBetween(prevName, prev, d.name, to, s.transportIn, hillyPlaces.has(s.destination) || hillyPlaces.has(prevSlug)));
    prevName = d.name;
    prev = to;
    prevSlug = s.destination;
  }
  if (stops.length) legs.push(legBetween(prevName, prev, o.name, o, stops[0].transportIn, hillyPlaces.has(prevSlug)));
  return legs;
}

/** The rough number shown to the customer while building a trip (economy level). */
export function estimateTrip(stops: Stop[], adults: number, children: number, originId: string): number {
  const p = people(adults, children);
  let total = 0;
  for (const s of stops) {
    const dest = bySlug(s.destination);
    if (!dest) continue;
    total += s.nights * dest.perNight * p;
    total += stopAddons(s).reduce((a, x) => a + x.cost, 0) * p;
  }
  total += routeLegs(originId, stops).reduce((a, l) => a + l.cost, 0) * p;
  return roundTo(total, 500);
}

const addonTier: Record<Tier, number> = { economy: 1, comfort: 1.25, premium: 1.6 };

/** Starting point for the owner's quote builder: three plans with editable line items. */
export function buildQuotes(stops: Stop[], adults: number, children: number, originId: string, marginPct = 12): Quote[] {
  const p = people(adults, children);
  const legs = routeLegs(originId, stops);
  const home = originById(originId).name;
  const addonTotal = stops.reduce((a, s) => a + stopAddons(s).reduce((b, x) => b + x.cost, 0), 0);
  const addonCount = stops.reduce((a, s) => a + stopAddons(s).length, 0);
  return TIERS.map((tier) => {
    const m = tierMultiplier[tier];
    let stays = 0;
    let local = 0;
    let activities = 0;
    for (const s of stops) {
      const dest = bySlug(s.destination);
      if (!dest) continue;
      const base = s.nights * dest.perNight * p * m;
      stays += base * 0.55;
      local += base * 0.25;
      activities += base * 0.2;
    }
    const travel = legs.reduce((a, l) => a + l.cost, 0) * p * (tier === "premium" ? 1.15 : tier === "comfort" ? 1.05 : 1);
    const lines = [
      { label: "Hotels and stays", amount: roundTo(stays) },
      { label: "Transfers and local transport", amount: roundTo(local) },
      { label: "Sightseeing and experiences", amount: roundTo(activities) },
      { label: `Travel from ${home} and back (${legs.length} legs)`, amount: roundTo(travel) },
    ];
    if (addonCount > 0) lines.push({ label: `Nearby add-ons (${addonCount})`, amount: roundTo(addonTotal * p * addonTier[tier]) });
    return { tier, lines, marginPct, total: quoteTotal(lines, marginPct), summary: "" };
  });
}

export const quoteTotal = (lines: { amount: number }[], marginPct: number) =>
  roundTo(lines.reduce((a, l) => a + l.amount, 0) * (1 + marginPct / 100), 500);
