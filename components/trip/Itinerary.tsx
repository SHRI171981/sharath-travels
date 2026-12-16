import Image from "next/image";
import { bySlug, transportLabels } from "@/lib/destinations";
import { hoursLabel, kmLabel, originById } from "@/lib/geo";
import { routeLegs, stopAddons } from "@/lib/pricing";
import { inr, stopDates, stopNights } from "@/lib/trip";
import type { Trip } from "@/lib/types";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const icon = { flight: "✈", train: "🚆", bus: "🚌", cab: "🚗" } as const;

export default function Itinerary({ trip }: { trip: Trip }) {
  const dates = stopDates(trip);
  const legs = routeLegs(trip.origin, trip.stops);
  const home = originById(trip.origin).name;
  const back = legs.length > trip.stops.length ? legs[legs.length - 1] : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm text-muted">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-700 text-xs text-white">⌂</span>
        Starting from <strong className="text-ink">{home}</strong> on {fmt(new Date(trip.startDate))}
      </div>

      {trip.stops.map((s, i) => {
        const d = bySlug(s.destination)!;
        const leg = legs[i];
        const addons = stopAddons(s);
        const n = stopNights(s);
        return (
          <div key={s.destination}>
            {leg && (
              <div className="mb-2 ml-3 flex flex-wrap items-center gap-x-3 gap-y-0.5 border-l border-line pl-4 text-xs text-muted">
                <span>{icon[leg.mode]} {leg.from} → {leg.to} by {transportLabels[leg.mode].toLowerCase()}</span>
                <span>{kmLabel(leg.km)}</span>
                <span>{hoursLabel(leg.hours)}</span>
              </div>
            )}
            <div className="rounded-2xl border border-line bg-white p-3">
              <div className="flex gap-3 sm:gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-36">
                  <Image src={d.imageSm} alt={d.name} fill sizes="144px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1 py-0.5">
                  <h4 className="font-display text-lg font-semibold leading-tight">{d.name}</h4>
                  <div className="mt-0.5 text-xs font-semibold text-brand-600">{fmt(dates[i].start)} – {fmt(dates[i].end)} · {n} night{n > 1 ? "s" : ""}</div>
                  <ul className="mt-2 hidden flex-wrap gap-x-4 gap-y-1 text-xs text-ink/80 sm:flex">
                    {d.highlights.map((h) => <li key={h}>• {h}</li>)}
                  </ul>
                </div>
              </div>
              {addons.length > 0 && (
                <div className="mt-3 border-t border-line pt-3">
                  <div className="text-xs font-semibold text-muted">Added nearby</div>
                  <ul className="mt-1.5 space-y-1">
                    {addons.map((a) => (
                      <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                        <span className="font-medium">+ {a.name}</span>
                        <span className="text-xs text-muted">{a.nights > 0 ? `${a.nights} night${a.nights > 1 ? "s" : ""} · ` : ""}{a.km} km · {hoursLabel(a.hours)} · {inr(a.cost)} pp</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {back && (
        <div className="ml-3 flex flex-wrap items-center gap-x-3 gap-y-0.5 border-l border-line pl-4 text-xs text-muted">
          <span>{icon[back.mode]} {back.from} → {back.to} (home) by {transportLabels[back.mode].toLowerCase()}</span>
          <span>{kmLabel(back.km)}</span>
          <span>{hoursLabel(back.hours)}</span>
        </div>
      )}
    </div>
  );
}
