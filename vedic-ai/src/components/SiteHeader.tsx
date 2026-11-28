import Link from "next/link";

export function SiteHeader({ light = false }: { light?: boolean }) {
  const text = light ? "text-white/90" : "text-ink";
  const muted = light ? "text-white/70 hover:text-white" : "text-ink/70 hover:text-ink";
  const cta = light
    ? "bg-brass text-ink hover:bg-[#c99a4a]"
    : "bg-teal text-white hover:bg-teal-deep";

  return (
    <header className={`relative z-20 flex items-center justify-between gap-3 px-5 py-4 sm:px-6 sm:py-5 md:px-10 ${text}`}>
      <Link href="/" className="shrink-0 font-display text-2xl tracking-wide md:text-3xl">
        Nakshatra
      </Link>
      <nav className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm sm:gap-x-5 md:gap-8">
        <Link href="/chart" className={`hidden sm:inline ${muted}`}>
          Chart
        </Link>
        <Link href="/pricing" className={muted}>
          Pricing
        </Link>
        <Link
          href="/chart"
          className={`rounded-sm px-3 py-2 text-sm font-medium transition sm:px-4 ${cta}`}
        >
          Open kundli
        </Link>
      </nav>
    </header>
  );
}
