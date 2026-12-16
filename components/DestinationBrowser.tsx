"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { destinations, monthNames, styleLabels } from "@/lib/destinations";
import { inr } from "@/lib/trip";
import type { Style } from "@/lib/types";

export default function DestinationBrowser() {
  const params = useSearchParams();
  const initial = params.get("style") as Style | null;
  const [style, setStyle] = useState<Style | "all">(initial && initial in styleLabels ? initial : "all");
  const [q, setQ] = useState("");

  const list = destinations.filter(
    (d) =>
      (style === "all" || d.styles.includes(style)) &&
      (q.trim() === "" || (d.name + " " + d.state).toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button className="chip" data-on={style === "all"} onClick={() => setStyle("all")}>
          All
        </button>
        {(Object.keys(styleLabels) as Style[]).map((s) => (
          <button key={s} className="chip" data-on={style === s} onClick={() => setStyle(s)}>
            {styleLabels[s]}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a place" className="input sm:ml-auto sm:!w-56" />
      </div>

      <p className="mt-5 text-sm text-muted">
        {list.length} {list.length === 1 ? "place" : "places"}
      </p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <Link key={d.slug} href={`/destinations/${d.slug}/`} className="card group overflow-hidden transition hover:shadow-xl hover:shadow-brand-900/10">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={d.imageSm} alt={d.name} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand-700">{d.state}</span>
            </div>
            <div className="p-5">
              <h3 className="text-xl font-semibold">{d.name}</h3>
              <p className="mt-1 text-sm text-muted">{d.tagline}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-muted">
                <span>
                  Best: {monthNames[d.bestMonths[0] - 1]}
                  {" – "}
                  {monthNames[d.bestMonths[d.bestMonths.length - 1] - 1]}
                </span>
                <span className="font-semibold text-brand-700">from {inr(d.perNight * d.suggestedNights)} pp</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p className="mt-10 text-center text-muted">Nothing matches that. Try another style or search.</p>}
    </div>
  );
}
