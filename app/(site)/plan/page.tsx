import { Suspense } from "react";
import TripBuilder from "@/components/TripBuilder";

export const metadata = { title: "Plan your trip | Sharath" };

export default function PlanPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-4xl font-semibold md:text-5xl">Plan your trip, your way</h1>
      <p className="mt-2 mb-8 max-w-2xl text-muted">Add the places you want, in any order, and how you want to travel between them. We&apos;ll send three plans to choose from, usually the same day.</p>
      <Suspense fallback={<div className="h-96" />}>
        <TripBuilder />
      </Suspense>
    </main>
  );
}
