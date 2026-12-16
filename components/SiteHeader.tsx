"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
  const session = useSession();
  return (
    <header className={overHero ? "absolute inset-x-0 top-9 z-30" : "border-b border-line bg-white/80 backdrop-blur"}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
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
            <Link href="/owner/" className="btn btn-ghost !py-2">
              Owner dashboard
            </Link>
          )}
          <Link href="/plan/" className="btn btn-primary !py-2">
            Plan my trip
          </Link>
        </div>
      </div>
    </header>
  );
}
