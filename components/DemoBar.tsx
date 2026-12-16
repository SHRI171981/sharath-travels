"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { resetDemo, viewAsCustomer, viewAsOwner, viewAsVisitor } from "@/lib/mock/api";
import { useDB, useSession } from "@/lib/mock/store";

/**
 * A thin strip on every page. The demo needs no login: one click switches between what a visitor,
 * a customer and the owner see. Real accounts come later; this is only for showing the product.
 */
export default function DemoBar() {
  const router = useRouter();
  const session = useSession();
  const db = useDB();
  const customer = db?.customers.find((c) => c.id === session.customerId);
  const [sure, setSure] = useState(false);

  const opts: { role: "visitor" | "customer" | "owner"; label: string; go: () => void }[] = [
    { role: "visitor", label: "Visitor", go: () => { viewAsVisitor(); router.push("/"); } },
    { role: "customer", label: "Customer", go: () => { viewAsCustomer(); router.push("/my-trips/"); } },
    { role: "owner", label: "Owner", go: () => { viewAsOwner(); router.push("/owner/"); } },
  ];

  return (
    <div className="sticky top-0 z-50 bg-brand-900 text-white text-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:gap-4 sm:px-4">
        <div className="flex items-center gap-3">
          <span className="rounded bg-saffron-500 px-1.5 py-0.5 font-bold tracking-wide text-[10px]">DEMO</span>
          <span className="hidden text-brand-100 md:inline">Sample site: no login needed. Switch the view to see each side.</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-brand-200 sm:inline">View as</span>
          <div className="flex rounded-full bg-white/10 p-0.5">
            {opts.map((o) => (
              <button
                key={o.role}
                onClick={o.go}
                className={`rounded-full px-2.5 py-1 font-semibold transition sm:px-3 ${session.role === o.role ? "bg-white text-brand-800" : "text-white/80 hover:text-white"}`}
              >
                {o.label}
                {o.role === "customer" && session.role === "customer" && customer ? <span className="hidden sm:inline">{` · ${customer.name.split(" ")[0]}`}</span> : null}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              if (!sure) {
                setSure(true);
                setTimeout(() => setSure(false), 4000);
                return;
              }
              setSure(false);
              resetDemo();
              router.push("/");
            }}
            className={`ml-1 underline-offset-2 hover:underline ${sure ? "font-semibold text-saffron-400" : "text-brand-200 hover:text-white"}`}
          >
            <span className="sm:hidden">{sure ? "Sure?" : "Reset"}</span>
            <span className="hidden sm:inline">{sure ? "Click again to reset" : "Reset data"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
