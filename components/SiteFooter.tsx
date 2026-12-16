import Link from "next/link";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="mt-24 bg-brand-900 text-brand-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-brand-200">
            Trips across India, planned around you. Tell us where you want to go, pick one of three plans, and follow your booking in one place.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/destinations/" className="hover:text-white">Destinations</Link></li>
            <li><Link href="/plan/" className="hover:text-white">Plan a trip</Link></li>
            <li><Link href="/my-trips/" className="hover:text-white">My trips</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-white">About this site</h4>
          <ul className="space-y-2 text-sm">
            <li>Sample content and prices</li>
            <li>Photos from Unsplash</li>
            <li><Link href="/credits/" className="hover:text-white">Photo credits</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-200">© Sharath. Demo build: all trips, customers and payments shown are sample data.</div>
    </footer>
  );
}
