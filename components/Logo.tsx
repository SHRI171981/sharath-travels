import Link from "next/link";

export default function Logo({ light = false, linked = true }: { light?: boolean; linked?: boolean }) {
  const inner = (
    <>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-saffron-500">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 19 10 7l4 7 2-3 5 8Z" />
        </svg>
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${light ? "text-white" : "text-brand-800"}`}>Sharath</span>
    </>
  );
  // In the owner area the logo is just a mark, not a way back to the public site.
  return linked ? (
    <Link href="/" className="flex items-center gap-2">{inner}</Link>
  ) : (
    <div className="flex items-center gap-2">{inner}</div>
  );
}
