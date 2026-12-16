"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { tierLabels } from "@/lib/destinations";
import { cancelTrip, completeTrip, confirmPayment, recordPaymentManually } from "@/lib/mock/api";
import { useDB } from "@/lib/mock/store";
import { advanceAmount, approvedQuote, confirmedPaid, customerOf, fmtDate, fmtDateTime, inr, isLive, outstanding, totalNights, tripTitle, tripValue } from "@/lib/trip";
import StatusBadge from "../StatusBadge";
import Itinerary from "../trip/Itinerary";
import MessageThread from "../trip/MessageThread";
import Timeline from "../trip/Timeline";
import TripProgress from "../trip/TripProgress";
import QuoteBuilder from "./QuoteBuilder";

const Card = ({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) => (
  <section className="rounded-2xl bg-white p-6">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">{title}</h2>{right}</div>
    <div className="mt-4">{children}</div>
  </section>
);

export default function OwnerTripPage() {
  const id = useSearchParams().get("id");
  const db = useDB();
  const [sure, setSure] = useState(false);
  if (!db) return <div className="h-96" />;
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) return <div className="py-16 text-center"><h1 className="text-2xl font-semibold">Trip not found</h1><Link href="/owner/trips/" className="btn btn-dark mt-5">Back to trips</Link></div>;

  const c = customerOf(db, trip);
  const q = approvedQuote(trip);
  const pending = trip.payments.filter((p) => p.status === "pending");
  const due: "advance" | "balance" | null = trip.status === "approved" ? "advance" : trip.status === "advance_paid" ? "balance" : null;
  const editable = trip.status === "enquiry" || trip.status === "quoted";
  const cost = q ? q.lines.reduce((a, l) => a + l.amount, 0) : 0;

  return (
    <div>
      <Link href="/owner/trips/" className="text-sm text-muted hover:text-ink">← All trips</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold sm:text-3xl md:text-4xl">{tripTitle(trip)}</h1>
            <StatusBadge status={trip.status} owner />
          </div>
          <p className="mt-1 text-sm text-muted">{trip.ref} · {c?.name} · starts {fmtDate(trip.startDate)} · {totalNights(trip)} nights · {trip.adults + trip.children} traveller{trip.adults + trip.children > 1 ? "s" : ""}</p>
        </div>
        <div className="flex gap-2">
          {trip.status === "confirmed" && <button className="btn btn-dark" onClick={() => completeTrip(trip.id)}>Mark as completed</button>}
          {isLive(trip) && (
            <button className={`btn ${sure ? "bg-rose-600 text-white" : "btn-ghost text-rose-700"}`} onClick={() => { if (!sure) { setSure(true); setTimeout(() => setSure(false), 4000); return; } cancelTrip(trip.id, "owner"); }}>
              {sure ? "Click again to cancel" : "Cancel trip"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-white p-6"><TripProgress status={trip.status} /></div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card title="The request">
            <dl className="grid gap-4 text-sm sm:grid-cols-4">
              <div><dt className="text-muted">Travellers</dt><dd className="font-semibold">{trip.adults} adult{trip.adults > 1 ? "s" : ""}{trip.children ? `, ${trip.children} child${trip.children > 1 ? "ren" : ""}` : ""}</dd></div>
              <div><dt className="text-muted">Budget</dt><dd className="font-semibold">{trip.budget}</dd></div>
              <div><dt className="text-muted">Customer&apos;s estimate</dt><dd className="font-semibold">{inr(trip.estimate)}</dd></div>
              <div><dt className="text-muted">Received</dt><dd className="font-semibold">{fmtDateTime(trip.createdAt)}</dd></div>
            </dl>
            {trip.notes && <p className="mt-4 rounded-xl bg-paper p-3 text-sm">&ldquo;{trip.notes}&rdquo;</p>}
            <div className="mt-5"><Itinerary trip={trip} /></div>
          </Card>

          {editable && (
            <Card title={trip.quotes.length ? "Plans sent: edit and re-send" : "Build the three plans"}>
              <p className="-mt-2 mb-4 text-sm text-muted">Prices start from the route and traveller numbers. Change any line or margin, then send.</p>
              <QuoteBuilder key={trip.id + trip.quotes.length} trip={trip} />
            </Card>
          )}

          {q && (
            <Card title={`Approved plan: ${tierLabels[q.tier]}`}>
              <ul className="divide-y divide-line text-sm">
                {q.lines.map((l) => <li key={l.label} className="flex justify-between py-2"><span>{l.label}</span><span className="tabular-nums">{inr(l.amount)}</span></li>)}
                <li className="flex justify-between py-2 text-muted"><span>Margin ({q.marginPct}%)</span><span className="tabular-nums">{inr(q.total - cost)}</span></li>
                <li className="flex justify-between py-2 font-semibold"><span>Total</span><span className="tabular-nums">{inr(q.total)}</span></li>
              </ul>
            </Card>
          )}

          {(q || trip.payments.length > 0) && (
            <Card title="Payments" right={<span className="text-sm text-muted">Paid {inr(confirmedPaid(trip))} of {inr(tripValue(trip))}</span>}>
              {pending.length > 0 && (
                <div className="mb-4 space-y-2">
                  {pending.map((p) => (
                    <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-saffron-400/60 bg-saffron-100/50 p-4">
                      <div className="text-sm"><div className="font-semibold">{p.kind === "advance" ? "Advance" : "Balance"} of {inr(p.amount)} reported by the customer</div><div className="text-xs text-muted">{p.method.toUpperCase()} · Reference {p.reference} · check it in your bank or UPI app</div></div>
                      <button className="btn btn-primary" onClick={() => confirmPayment(trip.id, p.id)}>Confirm received</button>
                    </div>
                  ))}
                </div>
              )}
              <ul className="divide-y divide-line rounded-xl border border-line text-sm">
                {trip.payments.length === 0 && <li className="px-4 py-3 text-muted">Nothing paid yet. The advance is {inr(advanceAmount(tripValue(trip), db.settings.advancePct))} ({db.settings.advancePct}%).</li>}
                {trip.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between px-4 py-3">
                    <div><div className="font-medium">{p.kind === "advance" ? "Advance" : "Balance"} · {inr(p.amount)}</div><div className="text-xs text-muted">{p.method.toUpperCase()} · {p.reference} · {fmtDateTime(p.at)}</div></div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "confirmed" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{p.status === "confirmed" ? "Confirmed" : "To confirm"}</span>
                  </li>
                ))}
              </ul>
              {due && pending.length === 0 && (
                <button className="btn btn-ghost mt-4" onClick={() => recordPaymentManually(trip.id, due)}>Record {due} received offline ({inr(outstanding(trip) && due === "advance" ? advanceAmount(tripValue(trip), db.settings.advancePct) : outstanding(trip))})</button>
              )}
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Customer">
            <div className="text-sm">
              <div className="font-semibold">{c?.name}</div>
              <div className="text-muted">{c?.city}</div>
              <div className="mt-3 space-y-1"><div>📞 {c?.phone}</div><div>✉️ {c?.email}</div></div>
              <div className="mt-3 text-xs text-muted">{db.trips.filter((t) => t.customerId === c?.id).length} trips with Sharath</div>
            </div>
          </Card>
          <Card title="Messages"><MessageThread trip={trip} viewer="owner" otherName={c?.name.split(" ")[0] ?? "Customer"} /></Card>
          <Card title="History"><Timeline events={trip.timeline} /></Card>
        </div>
      </div>
    </div>
  );
}
