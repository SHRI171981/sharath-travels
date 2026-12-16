"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/lib/mock/store";
import Logo from "./Logo";

const links = [
  { href: "/destinations/", label: "Destinations" },
  { href: "/plan/", label: "Plan a trip" },
  { href: "/my-trips/", label: "My trips" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const overHero = pathname === "/"; // on the home page the header floats over the photo
  const [open, setOpen] = useState(false);
  const session = useSession();
  return (
    <header className={overHero ? "absolute inset-x-0 top-9 z-30" : "border-b border-line bg-white/80 backdrop-blur"}>
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:py-4">
        <Logo light={overHero} />
        <nav className={`hidden items-center gap-1 rounded-full px-2 py-1 md:flex ${overHero ? "bg-white/15 backdrop-blur" : ""}`}>
          {links.map((l) => {
            const on = pathname.startsWith(l.href.replace(/\/$/, ""));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  overHero ? (on ? "bg-white text-brand-800" : "text-white hover:bg-white/20") : on ? "bg-brand-50 text-brand-700" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {session.role === "owner" && (
            <Link href="/owner/" className="btn btn-ghost hidden !py-2 md:inline-flex">
              Owner dashboard
            </Link>
          )}
          <Link href="/plan/" className="btn btn-primary !px-4 !py-2">
            Plan my trip
          </Link>
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className={`grid h-10 w-10 place-items-center rounded-full md:hidden ${overHero ? "bg-white/15 text-white" : "bg-brand-50 text-brand-700"}`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        {open && (
          <div className="absolute inset-x-4 top-full z-40 mt-1 rounded-2xl border border-line bg-white p-2 shadow-2xl md:hidden">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-base font-medium text-ink hover:bg-brand-50">
                {l.label}
              </Link>
            ))}
            {session.role === "owner" && (
              <Link href="/owner/" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50">
                Owner dashboard
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
