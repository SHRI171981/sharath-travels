"use client";

import { useState } from "react";
import { resetDemo, saveSettings } from "@/lib/mock/api";
import { useDB } from "@/lib/mock/store";
import type { DB } from "@/lib/types";

export default function SettingsForm() {
  const db = useDB();
  const [draft, setDraft] = useState<DB["settings"] | null>(null);
  const [saved, setSaved] = useState(false);
  const [sure, setSure] = useState(false);
  if (!db) return <div className="h-96" />;
  const s = draft ?? db.settings;
  const set = (patch: Partial<typeof s>) => setDraft({ ...s, ...patch });

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold md:text-4xl">Settings</h1>
      <p className="mt-1 text-sm text-muted">These details are what customers see when they pay.</p>

      <section className="mt-6 rounded-2xl bg-white p-6">
        <h2 className="text-xl font-semibold">Payment details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="upi">UPI ID</label><input id="upi" className="input" value={s.upiId} onChange={(e) => set({ upiId: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="bank">Account name</label><input id="bank" className="input" value={s.bankName} onChange={(e) => set({ bankName: e.target.value })} /></div>
          <div><label className="label" htmlFor="acc">Account number</label><input id="acc" className="input" value={s.bankAccount} onChange={(e) => set({ bankAccount: e.target.value })} /></div>
          <div><label className="label" htmlFor="ifsc">IFSC</label><input id="ifsc" className="input" value={s.bankIfsc} onChange={(e) => set({ bankIfsc: e.target.value })} /></div>
          <div><label className="label" htmlFor="adv">Advance to lock a trip (%)</label><input id="adv" className="input" inputMode="numeric" value={s.advancePct} onChange={(e) => set({ advancePct: Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0) })} /></div>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <button className="btn btn-dark" onClick={() => { saveSettings(s); setDraft(null); setSaved(true); setTimeout(() => setSaved(false), 2500); }}>Save settings</button>
          {saved && <span className="text-sm font-medium text-emerald-700">Saved.</span>}
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-white p-6">
        <h2 className="text-xl font-semibold">Demo data</h2>
        <p className="mt-1 text-sm text-muted">All trips, customers and payments in this demo are sample data stored in this browser. Resetting brings back the starting set.</p>
        <button className={`btn mt-4 ${sure ? "bg-rose-600 text-white" : "btn-ghost"}`} onClick={() => { if (!sure) { setSure(true); setTimeout(() => setSure(false), 4000); return; } resetDemo(); }}>
          {sure ? "Click again to reset everything" : "Reset demo data"}
        </button>
      </section>
    </div>
  );
}
