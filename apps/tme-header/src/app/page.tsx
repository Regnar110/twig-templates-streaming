import { TmeHeader } from "@/components/header/TmeHeader";

export default function Home() {
  return (
    <>
      <TmeHeader />
      <main className="mx-auto max-w-[1280px] flex-1 px-4 py-10 lg:px-6">
        <div className="rounded border border-tme-gray-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-tme-gray-900">
            Demo nagłówka TME
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-tme-gray-700">
            Odwzorowanie układu nagłówka z{" "}
            <a
              href="https://www.tme.eu/pl/"
              className="text-tme-red underline-offset-2 hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              tme.eu
            </a>
            : baner regionu, pasek kontaktu, logo, wyszukiwarka katalogu, ikony klienta i czerwona
            nawigacja główna.
          </p>
          <p className="mt-4 text-sm text-tme-gray-500">
            Next.js 16.2 · App Router · Tailwind CSS 4
          </p>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <article
              key={i}
              className="rounded border border-tme-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 h-28 rounded bg-tme-gray-100" />
              <h2 className="text-sm font-semibold text-tme-gray-800">
                Przykładowa karta produktu {i + 1}
              </h2>
              <p className="mt-1 text-xs text-tme-gray-500">
                Placeholder treści pod nagłówkiem — symuluje katalog.
              </p>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
