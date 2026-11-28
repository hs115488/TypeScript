import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { formatPrice, PRODUCTS } from "@/lib/products";

export default function HomePage() {
  const featured = PRODUCTS.filter((p) => p.id !== "credit_pack");

  return (
    <main>
      <section className="relative min-h-[100svh] overflow-hidden sky-field text-white">
        <div className="absolute inset-0 star-dust opacity-70" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22><circle cx=%2240%22 cy=%2240%22 r=%221.2%22 fill=%22rgba(255,255,255,0.06)%22/></svg>')] opacity-40" />
        <SiteHeader light />
        <div className="relative z-10 mx-auto flex min-h-[calc(100svh-88px)] max-w-6xl flex-col justify-center px-6 pb-20 pt-10 md:px-10">
          <p className="animate-rise font-display text-5xl tracking-wide text-white md:text-7xl lg:text-8xl">
            Nakshatra
          </p>
          <h1 className="animate-rise-delay mt-5 max-w-2xl font-display text-3xl leading-tight text-white/95 md:text-5xl">
            Vedic charts that speak in clear, modern language.
          </h1>
          <p className="animate-rise-late mt-5 max-w-xl text-base text-white/75 md:text-lg">
            Sidereal kundli, Moon nakshatra, and AI interpretation — free to taste, paid to go deep.
          </p>
          <div className="animate-rise-late mt-8 flex flex-wrap gap-3">
            <Link
              href="/chart"
              className="bg-brass px-6 py-3 text-sm font-semibold text-ink transition hover:bg-[#c99a4a]"
            >
              Cast your kundli
            </Link>
            <Link
              href="/pricing"
              className="border border-white/35 px-6 py-3 text-sm font-medium text-white/90 transition hover:border-white hover:bg-white/5"
            >
              View pricing
            </Link>
          </div>
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 bottom-[-20%] h-[70vmin] w-[70vmin] rounded-full border border-brass/30 pulse-soft md:right-[5%]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-8 bottom-[-8%] h-[48vmin] w-[48vmin] rounded-full border border-white/10 orbit-ring md:right-[12%]"
        />
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20 md:px-10">
        <h2 className="font-display text-3xl md:text-4xl">How the money works</h2>
        <p className="mt-3 max-w-2xl text-ink/70">
          Freemium Vedic AI: one free credit to start, then paid readings and a monthly pass.
        </p>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {featured.map((product) => (
            <div key={product.id} className="border-t border-[var(--line)] pt-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-2xl">{product.name}</h3>
                <span className="text-sm font-medium text-teal">
                  {formatPrice(product.priceCents)}
                  {product.id === "soma_pass" ? "/mo" : ""}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink/70">{product.blurb}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-ink/80">
                {product.features.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Link
          href="/pricing"
          className="mt-10 inline-block bg-teal px-5 py-3 text-sm font-medium text-white hover:bg-teal-deep"
        >
          Start earning with your chart
        </Link>
      </section>

      <section className="border-t border-[var(--line)] bg-mist/60">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-2 md:px-10">
          <div>
            <h2 className="font-display text-3xl md:text-4xl">Built for seekers and sellers</h2>
            <p className="mt-4 text-ink/70">
              Nakshatra calculates a Lahiri-sidereal chart in the browser, then writes an AI
              narrative you can sell as Essential or Premium. Credits and saved charts live in
              localStorage. Connect Stripe for real payments; demo unlock works without keys.
            </p>
          </div>
          <ol className="space-y-5 text-sm text-ink/80">
            <li>
              <span className="font-medium text-teal">1.</span> Visitor casts a free Moon glimpse
              and sees a locked premium teaser.
            </li>
            <li>
              <span className="font-medium text-teal">2.</span> Checkout grants credits or Soma Pass
              in this browser.
            </li>
            <li>
              <span className="font-medium text-teal">3.</span> Paid AI readings save locally for
              return visits on the same device.
            </li>
          </ol>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] px-6 py-8 text-sm text-ink/55 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <span className="font-display text-lg text-ink">Nakshatra</span>
          <span>Entertainment & guidance — not medical, legal, or financial advice.</span>
        </div>
      </footer>
    </main>
  );
}
