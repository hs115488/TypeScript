"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PRODUCTS, formatPrice, type ProductId } from "@/lib/products";
import { applyProduct, getBalance } from "@/lib/storage";

export function PricingClient() {
  const params = useSearchParams();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [credits, setCredits] = useState<number | null>(null);
  const [plan, setPlan] = useState("free");
  const [payments, setPayments] = useState<"stripe" | "demo">("demo");

  function refreshMe() {
    const balance = getBalance();
    setCredits(balance.credits);
    setPlan(balance.plan);
  }

  useEffect(() => {
    refreshMe();
    fetch("/api/checkout")
      .then((r) => r.json())
      .then((d) => {
        if (d.payments === "stripe" || d.payments === "demo") setPayments(d.payments);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const demo = params.get("demo_unlock");
    const product = params.get("product") as ProductId | null;
    const sessionId = params.get("session_id");
    const success = params.get("success");

    async function unlock(id: string, productHint: string | null) {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id, productId: productHint }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Could not verify purchase.");
        return;
      }
      const result = applyProduct(data.productId as ProductId, id);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      setMessage(
        result.already
          ? "Purchase already applied in this browser."
          : `Unlocked ${data.productId}. Credits saved to localStorage.`,
      );
      refreshMe();
    }

    if (demo) unlock(demo, product).catch(() => setMessage("Demo unlock failed."));
    else if (success && sessionId)
      unlock(sessionId, product).catch(() => setMessage("Unlock failed."));
    else if (params.get("canceled")) setMessage("Checkout canceled.");
  }, [params]);

  async function buy(productId: ProductId) {
    setBusyId(productId);
    setMessage("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");

      if (data.demo && data.sessionId) {
        const result = applyProduct(productId, data.sessionId);
        if (!result.ok) throw new Error(result.error);
        setMessage(`Unlocked ${productId}. Credits saved to localStorage.`);
        refreshMe();
        return;
      }

      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setMessage("No checkout URL returned.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <p className="mt-3 max-w-2xl text-ink/70">
        Credits and plan live in this browser&apos;s localStorage (no server database). Stripe still
        runs through a checkout API when connected.
        {credits !== null ? (
          <span className="ml-1 font-medium text-teal">
            You have {credits} credit{credits === 1 ? "" : "s"} · {plan} plan · payments via{" "}
            {payments}.
          </span>
        ) : null}
      </p>

      {message ? (
        <p className="mt-4 border border-brass/30 bg-[rgba(184,137,59,0.1)] px-4 py-3 text-sm">
          {message}{" "}
          <Link href="/chart" className="font-medium text-teal underline-offset-2 hover:underline">
            Generate a reading
          </Link>
        </p>
      ) : null}

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {PRODUCTS.map((product) => (
          <div
            key={product.id}
            className="flex flex-col border border-[var(--line)] bg-white/70 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{product.name}</h2>
                {product.badge ? (
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-brass">
                    {product.badge}
                  </p>
                ) : null}
              </div>
              <p className="text-lg font-semibold text-teal">
                {formatPrice(product.priceCents)}
                {product.id === "soma_pass" ? (
                  <span className="text-sm font-normal text-ink/50">/mo</span>
                ) : null}
              </p>
            </div>
            <p className="mt-3 text-sm text-ink/70">{product.blurb}</p>
            <ul className="mt-4 flex-1 space-y-1.5 text-sm text-ink/80">
              {product.features.map((f) => (
                <li key={f}>· {f}</li>
              ))}
            </ul>
            <button
              type="button"
              disabled={busyId === product.id}
              onClick={() => buy(product.id)}
              className="mt-6 bg-teal px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-deep disabled:opacity-60"
            >
              {busyId === product.id
                ? "Working…"
                : payments === "demo"
                  ? "Demo unlock"
                  : "Buy with Stripe"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
