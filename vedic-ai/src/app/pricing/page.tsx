import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { PricingClient } from "./PricingClient";

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-paper">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <h1 className="font-display text-4xl md:text-5xl">Pricing that funds the sky</h1>
        <Suspense fallback={<p className="mt-3 text-ink/70">Loading plans…</p>}>
          <PricingClient />
        </Suspense>
        <p className="mt-10 max-w-3xl text-sm text-ink/55">
          Balance is stored only in this browser. Clearing site data resets credits. To accept real
          money, bind <code className="text-ink">STRIPE_SECRET_KEY</code> (and optionally{" "}
          <code className="text-ink">OPENAI_API_KEY</code>) in Cursor app secrets, then republish.
          Readings are guidance, not professional advice.
        </p>
      </div>
    </main>
  );
}
