"use client";

import { useState } from "react";
import { submitPayment } from "@/lib/mock/api";
import { advanceAmount, confirmedPaid, fmtDateTime, inr, tripValue } from "@/lib/trip";
import type { DB, Trip } from "@/lib/types";

export default function PaymentPanel({ trip, settings, interactive }: { trip: Trip; settings: DB["settings"]; interactive: boolean }) {
  const [method, setMethod] = useState<"upi" | "bank">("upi");
  const [reference, setReference] = useState("");
  const [err, setErr] = useState("");

  const total = tripValue(trip);
  const paid = confirmedPaid(trip);
  const advance = advanceAmount(total, settings.advancePct);
  const hasPending = trip.payments.some((p) => p.status === "pending");

  const due: "advance" | "balance" | null =
    trip.status === "approved" ? "advance" : trip.status === "advance_paid" ? "balance" : null;
  const dueAmount = due === "advance" ? advance : Math.max(0, total - advance);

  const pay = () => {
    if (reference.trim().length < 4) return setErr("Enter the UPI or bank reference number so we can match your payment.");
    if (!due) return;
    submitPayment(trip.id, { kind: due, method, reference });
    setReference("");
    setErr("");
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-paper p-3"><div className="text-xs text-muted">Trip total</div><div className="font-display text-lg font-semibold">{inr(total)}</div></div>
        <div className="rounded-xl bg-paper p-3"><div className="text-xs text-muted">Paid</div><div className="font-display text-lg font-semibold text-emerald-700">{inr(paid)}</div></div>
        <div className="rounded-xl bg-paper p-3"><div className="text-xs text-muted">Remaining</div><div className="font-display text-lg font-semibold">{inr(Math.max(0, total - paid))}</div></div>
      </div>

      {interactive && due && !hasPending && (
        <div className="mt-5 rounded-2xl border border-saffron-400/60 bg-saffron-100/50 p-5">
          <div className="font-semibold">{due === "advance" ? `Pay the advance: ${inr(advance)} (${settings.advancePct}%)` : `Pay the balance: ${inr(dueAmount)}`}</div>
          <div className="mt-3 flex gap-2">
            <button type="button" className="chip" data-on={method === "upi"} onClick={() => setMethod("upi")}>UPI</button>
            <button type="button" className="chip" data-on={method === "bank"} onClick={() => setMethod("bank")}>Bank transfer</button>
          </div>
          <div className="mt-3 rounded-xl bg-white p-4 text-sm">
            {method === "upi" ? (
              <>Pay to UPI ID <strong className="select-all">{settings.upiId}</strong></>
            ) : (
              <div className="space-y-0.5">
                <div>{settings.bankName}</div>
                <div>A/c <strong className="select-all">{settings.bankAccount}</strong> · IFSC <strong className="select-all">{settings.bankIfsc}</strong></div>
              </div>
            )}
            <div className="mt-1 text-xs text-muted">Sample details for the demo. No real payment happens here.</div>
          </div>
          <label className="label mt-4" htmlFor="ref">After paying, enter the reference number</label>
          <div className="flex gap-2">
            <input id="ref" className="input" placeholder="For example 4128 9034 7712" value={reference} onChange={(e) => setReference(e.target.value)} />
            <button type="button" className="btn btn-primary whitespace-nowrap" onClick={pay}>I&apos;ve paid</button>
          </div>
          {err && <div className="mt-2 text-sm text-rose-700">{err}</div>}
        </div>
      )}

      {hasPending && trip.status !== "confirmed" && (
        <div className="mt-5 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">Thanks! We&apos;re confirming your payment. This page will update as soon as we do.</div>
      )}

      {trip.payments.length > 0 && (
        <ul className="mt-5 divide-y divide-line rounded-xl border border-line">
          {trip.payments.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div>
                <div className="font-medium">{p.kind === "advance" ? "Advance" : "Balance"} · {inr(p.amount)}</div>
                <div className="text-xs text-muted">{p.method.toUpperCase()} · Ref {p.reference} · {fmtDateTime(p.at)}</div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "confirmed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {p.status === "confirmed" ? "Confirmed" : "Awaiting confirmation"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
