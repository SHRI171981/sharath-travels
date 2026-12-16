import credits from "@/lib/photo-credits.json";

export const metadata = { title: "Photo credits | Sharath" };

export default function CreditsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-semibold">Photo credits</h1>
      <p className="mt-3 text-muted">
        The photographs on this demo site are free-to-use images from Unsplash. They are placeholders until Sharath has photos from his own trips. Each link opens the original photo and its photographer.
      </p>
      <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
        {credits.map((c) => (
          <li key={c.slug} className="flex items-center justify-between px-5 py-3 text-sm">
            <span className="font-medium">{c.title}</span>
            <a href={c.url} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">View on Unsplash ↗</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
