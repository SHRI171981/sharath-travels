import { Suspense } from "react";
import DestinationBrowser from "@/components/DestinationBrowser";

export const metadata = { title: "Destinations | Sharath" };

export default function DestinationsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-4xl font-semibold md:text-5xl">Destinations</h1>
      <p className="mt-2 mb-8 max-w-xl text-muted">Start from a place you love, or filter by the kind of trip. Prices are per person for the suggested stay, at Economy level.</p>
      <Suspense fallback={null}>
        <DestinationBrowser />
      </Suspense>
    </main>
  );
}
