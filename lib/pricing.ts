import { bySlug, tierMultiplier, transportPrice } from "./destinations";
import type { Quote, Stop, Tier } from "./types";

const TIERS: Tier[] = ["economy", "comfort", "premium"];

export const people = (adults: number, children: number) => adults + children * 0.6;

const roundTo = (n: number, step = 100) => Math.round(n / step) * step;

/** The rough number shown to the customer while building a trip (economy level). */
export function estimateTrip(stops: Stop[], adults: number, children: number): number {
  const p = people(adults, children);
  let total = 0;
  for (const s of stops) {
    const dest = bySlug(s.destination);
    if (!dest) continue;
    total += s.nights * dest.perNight * p + transportPrice[s.transportIn] * p;
  }
  return roundTo(total, 500);
}

/** Starting point for the owner's quote builder: three plans with editable line items. */
export function buildQuotes(stops: Stop[], adults: number, children: number, marginPct = 12): Quote[] {
  const p = people(adults, children);
  return TIERS.map((tier) => {
    const m = tierMultiplier[tier];
    let stays = 0;
    let local = 0;
    let activities = 0;
    let intercity = 0;
    for (const s of stops) {
      const dest = bySlug(s.destination);
      if (!dest) continue;
      const base = s.nights * dest.perNight * p * m;
      stays += base * 0.55;
      local += base * 0.25;
      activities += base * 0.2;
      intercity += transportPrice[s.transportIn] * p * (tier === "premium" ? 1.15 : tier === "comfort" ? 1.05 : 1);
    }
    const lines = [
      { label: "Hotels and stays", amount: roundTo(stays) },
      { label: "Transfers and local transport", amount: roundTo(local) },
      { label: "Sightseeing and experiences", amount: roundTo(activities) },
      { label: `Travel to each stop (${stops.length} leg${stops.length === 1 ? "" : "s"})`, amount: roundTo(intercity) },
    ];
    return {
      tier,
      lines,
      marginPct,
      total: quoteTotal(lines, marginPct),
      summary: "",
    };
  });
}

export const quoteTotal = (lines: { amount: number }[], marginPct: number) =>
  roundTo(lines.reduce((a, l) => a + l.amount, 0) * (1 + marginPct / 100), 500);
