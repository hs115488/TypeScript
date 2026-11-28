import Link from "next/link";

export function SiteHeader({ light = false }: { light?: boolean }) {
  const text = light ? "text-white/90" : "text-ink";
  const muted = light ? "text-white/70 hover:text-white" : "text-ink/70 hover:text-ink";
  const cta = light
    ? "bg-brass text-ink hover:bg-[#c99a4a]"
    : "bg-teal text-white hover:bg-teal-deep";

  return (
    <header className={`relative z-20 flex items-center justify-between px-6 py-5 md:px-10 ${text}`}>
      <Link href="/" className="font-display text-2xl tracking-wide md:text-3xl">
        Nakshatra
      </Link>
      <nav className="flex items-center gap-5 text-sm md:gap-8">
        <Link href="/chart" className={muted}>
          Chart
        </Link>
        <Link href="/pricing" className={muted}>
          Pricing
        </Link>
        <Link
          href="/chart"
          className={`rounded-sm px-4 py-2 text-sm font-medium transition ${cta}`}
        >
          Open kundli
        </Link>
      </nav>
    </header>
  );
}
