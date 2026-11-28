import Stripe from "stripe";
import { getProduct, type ProductId } from "./products";

export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export async function createCheckoutSession(opts: {
  productId: ProductId;
  ownerId: string;
  origin: string;
}): Promise<{ url: string; sessionId: string; demo?: boolean }> {
  const product = getProduct(opts.productId);
  if (!product) throw new Error("Unknown product");

  const stripe = getStripe();
  if (!stripe) {
    const demoId = `demo_${opts.productId}_${Date.now()}`;
    const url = `${opts.origin}/pricing?demo_unlock=${demoId}&product=${opts.productId}`;
    return { url, sessionId: demoId, demo: true };
  }

  const session = await stripe.checkout.sessions.create({
    mode: product.id === "soma_pass" ? "subscription" : "payment",
    success_url: `${opts.origin}/pricing?success=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${opts.origin}/pricing?canceled=1`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: product.priceCents,
          ...(product.id === "soma_pass"
            ? {
                recurring: { interval: "month" as const },
              }
            : {}),
          product_data: {
            name: product.name,
            description: product.blurb,
          },
        },
      },
    ],
    metadata: {
      owner_id: opts.ownerId,
      product_id: product.id,
    },
  });

  if (!session.url || !session.id) throw new Error("Stripe session incomplete");
  return { url: session.url, sessionId: session.id };
}
