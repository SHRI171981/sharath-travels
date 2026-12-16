import Image from "next/image";
import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import MonthPicker from "@/components/MonthPicker";
import { destinations, styleImage, styleLabels } from "@/lib/destinations";
import type { Style } from "@/lib/types";

const featured = ["ladakh", "udaipur", "kerala", "andaman", "kashmir", "hampi"];

const steps = [
  { n: "1", t: "Build your route", d: "Pick the places, the nights at each, and how you travel between them. Or just tell us the vibe." },
  { n: "2", t: "Get three plans", d: "Economy, Comfort and Premium, side by side, so you see exactly what more money buys." },
  { n: "3", t: "Approve and pay", d: "Approve a plan from your trip page, pay by UPI or bank transfer, and watch the status update." },
  { n: "4", t: "Travel with backup", d: "Vouchers, itinerary and one person to message, all on the same page." },
];

const faqs = [
  ["How does a custom trip work?", "Tell us the places, dates and group. We send three priced plans. You approve one, pay an advance, and we handle the bookings."],
  ["Do I need an account?", "No password to remember. Send a request with your name and phone number and your trip page is created. Come back any time with your trip reference."],
  ["How do I pay?", "By UPI or bank transfer, straight to Sharath. You enter the reference on your trip page, we confirm it, and the status changes to paid."],
  ["Can I change a plan after approving?", "Yes, before the balance is due. Message us from the trip page and we'll update the plan and the price."],
  ["Do you only plan trips from Bangalore and Mysuru?", "We start there, but we plan trips anywhere in India and can arrange pick-ups from other cities."],
];

export default function Home() {
  return (
    <>
      {/* hero */}
      <section className="relative min-h-[580px] overflow-hidden bg-brand-900 text-white md:min-h-[640px]">
        <Image src="/images/destinations/hero.webp" alt="Key Monastery in Spiti Valley" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/85 via-brand-900/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-900/60 via-transparent to-transparent" />
        <div className="relative mx-auto flex min-h-[580px] max-w-7xl flex-col justify-center px-4 pb-12 pt-28 md:min-h-[640px] md:pb-24 md:pt-32">
          <h1 className="max-w-2xl text-4xl font-semibold leading-[1.05] sm:text-5xl md:text-7xl">
            All of India,
            <br />
            planned <span className="text-saffron-400">around you.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/85 md:mt-6 md:text-lg">
            Package tours and fully custom routes. Tell us where, get three plans to choose from, and follow your booking from one page.
          </p>
          <div className="mt-8 max-w-4xl md:mt-10">
            <HeroSearch />
          </div>
        </div>
      </section>

      {/* styles */}
      <section className="mx-auto max-w-7xl px-4 pt-14 md:pt-20">
        <h2 className="text-3xl font-semibold md:text-4xl">What kind of trip are you dreaming of?</h2>
        <p className="mt-2 text-muted">Nine ways to travel, something for every age and budget.</p>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
          {(Object.keys(styleLabels) as Style[]).map((s) => {
            const count = destinations.filter((d) => d.styles.includes(s)).length;
            return (
              <Link key={s} href={`/destinations/?style=${s}`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[16/10]">
                <Image src={`/images/destinations/${styleImage[s]}.webp`} alt="" fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="font-display text-xl font-semibold">{styleLabels[s]}</div>
                  <div className="text-xs text-white/80">{count} {count === 1 ? "place" : "places"}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* how it works */}
      <section className="mt-14 bg-saffron-100/60 py-12 md:mt-24 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-3xl font-semibold md:text-4xl">From &ldquo;where should we go?&rdquo; to bags packed</h2>
          <p className="mt-2 max-w-xl text-muted">No forms to print, no endless calls. Four steps, and your trip lives on one page you can come back to.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-4 md:gap-5">
            {steps.map((s) => (
              <div key={s.n} className="card p-4 md:p-6">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 font-display font-semibold text-white">{s.n}</div>
                <h3 className="mt-4 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm text-muted">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/plan/" className="btn btn-dark">Open the trip builder</Link>
          </div>
        </div>
      </section>

      {/* featured destinations */}
      <section className="mx-auto max-w-7xl px-4 pt-14 md:pt-20">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-semibold md:text-4xl">Places people dream about</h2>
            <p className="mt-2 text-muted">{destinations.length} destinations to start from, and we plan anywhere else in India on request.</p>
          </div>
          <Link href="/destinations/" className="hidden text-sm font-semibold text-brand-600 hover:underline md:block">See all destinations →</Link>
        </div>
        <div className="mt-8 grid auto-rows-[220px] gap-4 md:grid-cols-4">
          {featured.map((slug, i) => {
            const d = destinations.find((x) => x.slug === slug)!;
            const big = i === 0 || i === 3;
            return (
              <Link key={slug} href={`/destinations/${slug}/`} className={`group relative overflow-hidden rounded-2xl ${big ? "md:col-span-2 md:row-span-2" : ""}`}>
                <Image src={big ? d.image : d.imageSm} alt={d.name} fill sizes={big ? "50vw" : "25vw"} className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <div className={`font-display font-semibold ${big ? "text-3xl" : "text-xl"}`}>{d.name}</div>
                  <div className="mt-1 text-sm text-white/85">{d.tagline}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* month picker */}
      <section className="mx-auto max-w-7xl px-4 pt-16 md:pt-24">
        <h2 className="text-3xl font-semibold md:text-4xl">Where&apos;s good in&hellip;</h2>
        <p className="mt-2 mb-6 text-muted">Pick a month and see the places at their best.</p>
        <MonthPicker />
      </section>

      {/* why */}
      <section className="mx-auto mt-16 max-w-7xl px-4 md:mt-24">
        <h2 className="text-3xl font-semibold md:text-4xl">Everything a good travel desk does, done in the open</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["One page per trip", "Your plans, itinerary, payments and messages live on a single trip page. Open it any time to see exactly where things stand. No screenshots to keep."],
            ["Three options every time", "Every request gets an Economy, a Comfort and a Premium plan side by side, so you can see what each step up buys."],
            ["Clear, honest payments", "Pay an advance to lock the trip and the balance before you travel. Every payment is confirmed and recorded on your trip page."],
          ].map(([t, d]) => (
            <div key={t} className="card p-7">
              <h3 className="text-xl font-semibold">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* faq */}
      <section className="mx-auto mt-16 max-w-3xl px-4 md:mt-24">
        <h2 className="text-3xl font-semibold md:text-4xl">Questions travellers ask</h2>
        <div className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
          {faqs.map(([q, a]) => (
            <details key={q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                {q}
                <span className="ml-4 text-brand-500 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* cta */}
      <section className="mx-auto mt-16 max-w-7xl px-4 md:mt-24">
        <div className="relative overflow-hidden rounded-3xl bg-brand-800 px-5 py-12 text-center text-white md:px-8 md:py-16">
          <Image src="/images/destinations/kerala.webp" alt="" fill sizes="100vw" className="object-cover opacity-25" />
          <div className="relative">
            <h2 className="text-3xl font-semibold md:text-5xl">Tell us where you want to go.</h2>
            <p className="mx-auto mt-3 max-w-lg text-white/80">We&apos;ll plan the rest. Three plans, one trip page, a real person to message.</p>
            <Link href="/plan/" className="btn btn-primary mt-8 !px-8 !py-3">Plan my trip</Link>
          </div>
        </div>
      </section>
    </>
  );
}
