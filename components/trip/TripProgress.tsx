import type { TripStatus } from "@/lib/types";

const steps: { key: TripStatus; label: string }[] = [
  { key: "enquiry", label: "Request" },
  { key: "quoted", label: "Plans" },
  { key: "approved", label: "Approved" },
  { key: "advance_paid", label: "Advance paid" },
  { key: "confirmed", label: "Confirmed" },
  { key: "completed", label: "Travelled" },
];

export default function TripProgress({ status }: { status: TripStatus }) {
  if (status === "cancelled") return <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">This trip was cancelled.</div>;
  const at = steps.findIndex((s) => s.key === status);
  const doneAll = status === "completed";
  return (
    <>
      {/* phone: one line and a segmented bar */}
      <div className="sm:hidden">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold">{doneAll ? "All done" : `Step ${at + 1} of ${steps.length}`}</span>
          <span className="text-muted">{steps[at].label}{at < steps.length - 1 && !doneAll ? ` → ${steps[at + 1].label}` : ""}</span>
        </div>
        <div className="mt-2 flex gap-1.5">
          {steps.map((s, i) => (
            <span key={s.key} className={`h-1.5 flex-1 rounded-full ${i < at || doneAll ? "bg-brand-700" : i === at ? "bg-saffron-500" : "bg-line"}`} />
          ))}
        </div>
      </div>
    <ol className="hidden w-full items-center sm:flex">
      {steps.map((s, i) => {
        const done = i < at || status === "completed";
        const current = i === at && status !== "completed";
        return (
          <li key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                  done ? "bg-brand-700 text-white" : current ? "bg-saffron-500 text-white ring-4 ring-saffron-100" : "bg-white text-muted border border-line"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className={`whitespace-nowrap text-[11px] font-semibold ${done || current ? "text-ink" : "text-muted"}`}>{s.label}</span>
            </div>
            {i < steps.length - 1 && <div className={`mx-1 mb-5 h-0.5 flex-1 ${done ? "bg-brand-700" : "bg-line"}`} />}
          </li>
        );
      })}
    </ol>
    </>
  );
}
