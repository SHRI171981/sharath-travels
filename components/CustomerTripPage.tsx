"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { cancelTrip } from "@/lib/mock/api";
import { useDB, useSession } from "@/lib/mock/store";
import { fmtDate, isLive, nextStepForCustomer, totalNights, tripTitle } from "@/lib/trip";
import StatusBadge from "./StatusBadge";
import Itinerary from "./trip/Itinerary";
import MessageThread from "./trip/MessageThread";
import PaymentPanel from "./trip/PaymentPanel";
import QuoteCards from "./trip/QuoteCards";
import Timeline from "./trip/Timeline";
import TripProgress from "./trip/TripProgress";

const Section = ({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) => (
  <section className="card p-6">
    <h2 className="text-xl font-semibold">{title}</h2>
    {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

export default function CustomerTripPage() {
  const params = useSearchParams();
  const id = params.get("id");
  const isNew = params.get("new") === "1";
  const db = useDB();
  const session = useSession();
  const [sure, setSure] = useState(false);

  if (!db) return <div className="h-64" />;
  const trip = db.trips.find((t) => t.id === id);
  if (!trip) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-3xl font-semibold">We couldn&apos;t find that trip</h1>
        <Link href="/my-trips/" className="btn btn-dark mt-6">Go to My trips</Link>
      </div>
    );
  }

  const customer = db.customers.find((c) => c.id === trip.customerId);
  const allowed = session.role === "owner" || (session.role === "customer" && session.customerId === trip.customerId);
  if (!allowed) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-3xl font-semibold">This trip belongs to someone else</h1>
        <p className="mt-2 text-muted">Use the trip reference and phone number to open your own trip.</p>
        <Link href="/my-trips/" className="btn btn-dark mt-6">Find my trip</Link>
      </div>
    );
  }
  const interactive = session.role === "customer";
  const showPlans = trip.quotes.length > 0;
  const showPayments = ["approved", "advance_paid", "confirmed", "completed"].includes(trip.status) || trip.payments.length > 0;

  return (
    <div>
      <Link href="/my-trips/" className="text-sm text-muted hover:text-ink">← My trips</Link>

      {isNew && (
        <div className="mt-4 rounded-2xl bg-emerald-50 px-5 py-4 text-emerald-900">
          <div className="font-semibold">Your trip request is in.</div>
          <div className="text-sm">Your trip reference is <strong>{trip.ref}</strong>. Keep it handy: with your phone number it brings you back to this page any time.</div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold sm:text-4xl">{tripTitle(trip)}</h1>
            <StatusBadge status={trip.status} />
          </div>
          <p className="mt-2 text-muted">
            {trip.ref} · starts {fmtDate(trip.startDate)} · {totalNights(trip)} nights · {trip.adults} adult{trip.adults > 1 ? "s" : ""}{trip.children ? `, ${trip.children} child${trip.children > 1 ? "ren" : ""}` : ""}
          </p>
        </div>
        <button className="btn btn-ghost print:hidden" onClick={() => window.print()}>Print itinerary</button>
      </div>

      <div className="card mt-6 p-6">
        <TripProgress status={trip.status} />
        <div className="mt-5 rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800">{nextStepForCustomer(trip)}</div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {showPlans && (
            <Section
              title={trip.status === "quoted" ? "Your three plans" : "Your approved plan"}
              hint={trip.status === "quoted" ? "Same trip, three comfort levels. Approve the one you like, and message us if you want anything changed." : undefined}
            >
              <QuoteCards trip={trip} interactive={interactive} />
            </Section>
          )}
          {!showPlans && (
            <Section title="Your request">
              <p className="text-sm text-muted">We&apos;re putting together three plans for this trip. Budget noted: {trip.budget}.</p>
              {trip.notes && <p className="mt-2 rounded-xl bg-paper p-3 text-sm">&ldquo;{trip.notes}&rdquo;</p>}
            </Section>
          )}
          {showPayments && (
            <Section title="Payments">
              <PaymentPanel trip={trip} settings={db.settings} interactive={interactive} />
            </Section>
          )}
          <Section title="Itinerary"><Itinerary trip={trip} /></Section>
        </div>

        <div className="space-y-6 print:hidden">
          <Section title="Messages" hint={`Chat with Sharath about this trip.`}>
            <MessageThread trip={trip} viewer={interactive ? "customer" : "owner"} otherName={interactive ? "Sharath" : customer?.name.split(" ")[0] ?? "the customer"} />
          </Section>
          <Section title="Trip history"><Timeline events={trip.timeline} /></Section>
          {interactive && isLive(trip) && (
            <button
              className={`w-full rounded-xl border px-4 py-3 text-sm font-semibold ${sure ? "border-rose-600 bg-rose-600 text-white" : "border-line bg-white text-rose-700 hover:bg-rose-50"}`}
              onClick={() => {
                if (!sure) { setSure(true); setTimeout(() => setSure(false), 4000); return; }
                cancelTrip(trip.id, "customer");
              }}
            >
              {sure ? "Click again to cancel this trip" : "Cancel this trip"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
