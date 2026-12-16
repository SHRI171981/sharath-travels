import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bySlug, destinations, monthNames, styleLabels } from "@/lib/destinations";
import { inr } from "@/lib/trip";

export function generateStaticParams() {
  return destinations.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = bySlug(slug);
  return { title: d ? `${d.name} | Sharath` : "Sharath" };
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = bySlug(slug);
  if (!d) notFound();
  const related = destinations.filter((x) => x.slug !== d.slug && x.styles.some((s) => d.styles.includes(s))).slice(0, 3);

  return (
    <main>
      <section className="relative h-[380px] overflow-hidden bg-brand-900 md:h-[460px]">
        <Image src={d.image} alt={d.name} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 text-white">
          <Link href="/destinations/" className="mb-3 text-sm text-white/80 hover:text-white">← All destinations</Link>
          <h1 className="text-4xl font-semibold md:text-6xl">{d.name}</h1>
          <p className="mt-2 text-base text-white/85 md:text-lg">{d.state} · {d.tagline}</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 pb-28 lg:grid-cols-[1fr_340px] lg:py-12 lg:pb-12">
        <div>
          <p className="text-lg leading-relaxed text-ink/90">{d.blurb}</p>

          <h2 className="mt-10 text-2xl font-semibold">Highlights</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {d.highlights.map((h) => (
              <li key={h} className="card p-4 text-sm font-medium">{h}</li>
            ))}
          </ul>

          <h2 className="mt-10 text-2xl font-semibold">Best time to go</h2>
          <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-12">
            {monthNames.map((m, i) => {
              const on = d.bestMonths.includes(i + 1);
              return (
                <div key={m} className={`rounded-lg py-2 text-center text-xs font-semibold ${on ? "bg-brand-700 text-white" : "bg-white text-muted border border-line"}`}>
                  {m}
                </div>
              );
            })}
          </div>

          <h2 className="mt-10 text-2xl font-semibold">Good for</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {d.styles.map((s) => (
              <Link key={s} href={`/destinations/?style=${s}`} className="chip">{styleLabels[s]}</Link>
            ))}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <div className="text-sm text-muted">{d.suggestedNights} nights, from</div>
            <div className="mt-1 font-display text-4xl font-semibold text-brand-800">{inr(d.perNight * d.suggestedNights)}</div>
            <div className="text-xs text-muted">per person, Economy level, excluding travel to {d.name}</div>
            <Link href={`/plan/?to=${d.slug}`} className="btn btn-primary mt-6 w-full !py-3">Plan a trip to {d.name}</Link>
            <p className="mt-3 text-center text-xs text-muted">You&apos;ll get three plans with exact prices.</p>
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-muted">{d.suggestedNights} nights, from</div>
            <div className="font-display text-xl font-semibold leading-tight text-brand-800">{inr(d.perNight * d.suggestedNights)} <span className="text-xs font-normal text-muted">pp</span></div>
          </div>
          <Link href={`/plan/?to=${d.slug}`} className="btn btn-primary">Plan a trip</Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-4">
          <h2 className="text-2xl font-semibold">You might also like</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <Link key={r.slug} href={`/destinations/${r.slug}/`} className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={r.imageSm} alt={r.name} fill sizes="33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 font-display text-xl font-semibold text-white">{r.name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
