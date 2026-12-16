import { Suspense } from "react";
import OwnerTripPage from "@/components/owner/OwnerTripPage";

export default function Page() {
  return (
    <Suspense fallback={<div className="h-96" />}>
      <OwnerTripPage />
    </Suspense>
  );
}
