import { getProduct } from "@/lib/products";
import { getStripe, stripeConfigured } from "@/lib/stripe";

/** Confirms a Stripe (or demo) checkout without server-side persistence. */
export async function POST(request: Request) {
  let body: { sessionId?: string; productId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const sessionId = (body.sessionId ?? "").trim();
  if (!sessionId) {
    return Response.json({ error: "sessionId required" }, { status: 400 });
  }

  if (sessionId.startsWith("demo_")) {
    const productId = body.productId || sessionId.replace(/^demo_/, "").replace(/_\d+$/, "");
    const product = getProduct(productId);
    if (!product) {
      return Response.json({ error: "Unknown demo product" }, { status: 400 });
    }
    return Response.json({ paid: true, productId: product.id, demo: true });
  }

  if (!stripeConfigured()) {
    return Response.json({ error: "Stripe not configured" }, { status: 400 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return Response.json({ error: "Stripe not configured" }, { status: 400 });
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid" && session.status !== "complete") {
    return Response.json({ error: "Payment not complete" }, { status: 402 });
  }

  const productId = session.metadata?.product_id ?? body.productId ?? "";
  const product = getProduct(productId);
  if (!product) {
    return Response.json({ error: "Unknown product on session" }, { status: 400 });
  }

  return Response.json({ paid: true, productId: product.id, demo: false });
}
