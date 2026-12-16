import { fmtDateTime } from "@/lib/trip";
import type { TimelineEvent } from "@/lib/types";

const dot = { customer: "bg-saffron-500", owner: "bg-brand-600", system: "bg-stone-400" };

export default function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative space-y-4 border-l border-line pl-5">
      {[...events].reverse().map((e) => (
        <li key={e.id} className="relative">
          <span className={`absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dot[e.by]}`} />
          <div className="text-sm">{e.text}</div>
          <div className="text-xs text-muted">{fmtDateTime(e.at)} · {e.by === "customer" ? "Customer" : e.by === "owner" ? "Sharath" : "System"}</div>
        </li>
      ))}
    </ol>
  );
}
