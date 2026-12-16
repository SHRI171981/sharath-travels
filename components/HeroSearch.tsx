"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { destinations, monthNames } from "@/lib/destinations";

export default function HeroSearch() {
  const router = useRouter();
  const [to, setTo] = useState("");
  const [month, setMonth] = useState("");
  const [who, setWho] = useState("couple");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const q = new URLSearchParams();
        if (to) q.set("to", to);
        if (month) q.set("month", month);
        q.set("who", who);
        router.push(`/plan/?${q.toString()}`);
      }}
      className="grid gap-2 rounded-3xl bg-white p-3 text-ink shadow-2xl shadow-black/20 md:grid-cols-[1.3fr_1fr_1fr_auto]"
    >
      <label className="block rounded-2xl px-4 py-2 hover:bg-brand-50">
        <span className="block text-xs font-semibold text-muted">Where to?</span>
        <select value={to} onChange={(e) => setTo(e.target.value)} className="w-full bg-transparent text-sm font-medium outline-none">
          <option value="">Anywhere in India</option>
          {destinations.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block rounded-2xl px-4 py-2 hover:bg-brand-50">
        <span className="block text-xs font-semibold text-muted">When</span>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full bg-transparent text-sm font-medium outline-none">
          <option value="">Any time</option>
          {monthNames.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </select>
      </label>
      <label className="block rounded-2xl px-4 py-2 hover:bg-brand-50">
        <span className="block text-xs font-semibold text-muted">Who&apos;s going</span>
        <select value={who} onChange={(e) => setWho(e.target.value)} className="w-full bg-transparent text-sm font-medium outline-none">
          <option value="solo">Just me</option>
          <option value="couple">A couple</option>
          <option value="family">Family with kids</option>
          <option value="friends">Friends or group</option>
        </select>
      </label>
      <button type="submit" className="btn btn-primary !px-8 !py-3">
        Plan my trip
      </button>
    </form>
  );
}
