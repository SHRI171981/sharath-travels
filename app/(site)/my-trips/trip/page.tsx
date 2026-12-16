import { Suspense } from "react";
import CustomerTripPage from "@/components/CustomerTripPage";

export const metadata = { title: "Your trip | Sharath" };

export default function TripPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12">
      <Suspense fallback={<div className="h-64" />}>
        <CustomerTripPage />
      </Suspense>
    </main>
  );
}
