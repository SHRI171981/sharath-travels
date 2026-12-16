"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { destinations, monthNames } from "@/lib/destinations";

export default function MonthPicker() {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const best = destinations.filter((d) => d.bestMonths.includes(month));
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {monthNames.map((m, i) => (
          <button key={m} className="chip" data-on={month === i + 1} onClick={() => setMonth(i + 1)}>
            {m}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        {best.length} of {destinations.length} places are at their best in {monthNames[month - 1]}.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        {best.map((d) => (
          <Link key={d.slug} href={`/destinations/${d.slug}/`} className="group relative aspect-[4/5] overflow-hidden rounded-2xl">
            <Image src={d.imageSm} alt={d.name} fill sizes="200px" className="object-cover transition duration-500 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 text-white">
              <div className="font-display text-base font-semibold leading-tight">{d.name}</div>
              <div className="text-[11px] text-white/80">{d.state}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
