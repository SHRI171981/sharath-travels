import Image from "next/image";
import { bySlug, transportLabels } from "@/lib/destinations";
import { stopDates } from "@/lib/trip";
import type { Trip } from "@/lib/types";

const fmt = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Itinerary({ trip }: { trip: Trip }) {
  const dates = stopDates(trip);
  return (
    <div className="space-y-4">
      {trip.stops.map((s, i) => {
        const d = bySlug(s.destination)!;
        return (
          <div key={s.destination} className="flex gap-4 rounded-2xl border border-line bg-white p-3">
            <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl">
              <Image src={d.imageSm} alt={d.name} fill sizes="144px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1 py-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="font-display text-lg font-semibold">{d.name}</h4>
                <span className="text-xs font-semibold text-brand-600">{fmt(dates[i].start)} – {fmt(dates[i].end)} · {s.nights} night{s.nights > 1 ? "s" : ""}</span>
              </div>
              <div className="text-xs text-muted">{i === 0 ? "Reach by" : "From previous stop by"} {transportLabels[s.transportIn].toLowerCase()}</div>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/80">
                {d.highlights.map((h) => <li key={h}>• {h}</li>)}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}
