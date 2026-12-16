import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export const metadata = { title: "Page not found | Sharath" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center px-4 py-24 text-center">
        <div className="font-display text-7xl font-semibold text-brand-200">404</div>
        <h1 className="mt-2 text-3xl font-semibold">We couldn&apos;t find that page</h1>
        <p className="mt-3 text-muted">The link may be old, or the page may have moved. Try one of these instead.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-dark">Go home</Link>
          <Link href="/destinations/" className="btn btn-ghost">Browse destinations</Link>
          <Link href="/plan/" className="btn btn-primary">Plan a trip</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
