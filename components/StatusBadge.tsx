import { statusClass, statusLabel } from "@/lib/trip";
import type { TripStatus } from "@/lib/types";

export default function StatusBadge({ status, owner = false }: { status: TripStatus; owner?: boolean }) {
  // The owner sees what needs doing, the customer sees where the trip stands.
  const ownerLabel: Partial<Record<TripStatus, string>> = { enquiry: "New request", quoted: "Waiting on customer", approved: "Awaiting advance" };
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass[status]}`}>
      {owner ? ownerLabel[status] ?? statusLabel[status] : statusLabel[status]}
    </span>
  );
}
