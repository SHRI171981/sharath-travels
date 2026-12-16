"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { viewAsOwner } from "@/lib/mock/api";
import { useSession } from "@/lib/mock/store";
import Logo from "../Logo";

const nav = [
  { href: "/owner/", label: "Dashboard", icon: "M3 12 12 3l9 9M5 10v10h5v-6h4v6h5V10" },
  { href: "/owner/trips/", label: "Trips", icon: "M4 6h16M4 12h16M4 18h10" },
  { href: "/owner/customers/", label: "Customers", icon: "M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM4 21a8 8 0 0 1 16 0" },
  { href: "/owner/settings/", label: "Settings", icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" },
];

export default function OwnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const session = useSession();
  const router = useRouter();

  if (session.role !== "owner") {
    return (
      <div className="grid flex-1 place-items-center px-4 py-24">
        <div className="card max-w-md p-8 text-center">
          <h1 className="text-2xl font-semibold">Owner area</h1>
          <p className="mt-2 text-sm text-muted">This is where the owner sees every request, quote and payment. In the demo there is no login: switch to the owner view to look around.</p>
          <button className="btn btn-dark mt-6" onClick={() => { viewAsOwner(); router.refresh(); }}>View as owner</button>
          <div className="mt-3"><Link href="/" className="text-sm text-brand-600 hover:underline">Back to the site</Link></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col bg-[#f4f1ea] md:flex-row">
      {/* phone: a compact top bar replaces the sidebar */}
      <div className="flex items-center justify-between bg-brand-900 px-4 py-3 text-brand-100 md:hidden">
        <Logo light />
        <Link href="/" className="text-xs font-semibold text-saffron-400">View site →</Link>
      </div>
      <div className="sticky top-9 z-30 bg-brand-900 text-brand-100 md:hidden">
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2.5">
          {nav.map((n) => {
            const on = n.href === "/owner/" ? pathname === "/owner" || pathname === "/owner/" : pathname.startsWith(n.href.replace(/\/$/, ""));
            return (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${on ? "bg-white text-brand-800" : "bg-white/10 text-white"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <aside className="sticky top-9 hidden h-[calc(100vh-2.25rem)] w-60 shrink-0 flex-col bg-brand-900 p-5 text-brand-100 md:flex">
        <Logo light />
        <div className="mt-1 text-xs text-brand-200">Owner dashboard</div>
        <nav className="mt-8 space-y-1">
          {nav.map((n) => {
            const on = n.href === "/owner/" ? pathname === "/owner" || pathname === "/owner/" : pathname.startsWith(n.href.replace(/\/$/, ""));
            return (
              <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${on ? "bg-white/12 text-white" : "hover:bg-white/8 hover:text-white"}`}>
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto rounded-xl bg-white/8 p-3 text-xs text-brand-200">
          <div className="font-semibold text-white">Sharath</div>
          Owner · full access
          <Link href="/" className="mt-2 block text-saffron-400 hover:underline">View public site →</Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
    </div>
  );
}
