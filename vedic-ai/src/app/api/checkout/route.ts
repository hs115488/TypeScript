import { getProduct, type ProductId } from "@/lib/products";
import { createCheckoutSession, stripeConfigured } from "@/lib/stripe";

export async function GET() {
  return Response.json({
    payments: stripeConfigured() ? "stripe" : "demo",
  });
}

export async function POST(request: Request) {
  let body: { productId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const product = getProduct(body.productId ?? "");
  if (!product) {
    return Response.json({ error: "Unknown product" }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const session = await createCheckoutSession({
    productId: product.id as ProductId,
    ownerId: "local",
    origin,
  });

  return Response.json({
    url: session.url,
    sessionId: session.sessionId,
    demo: Boolean(session.demo),
    productId: product.id,
    payments: stripeConfigured() ? "stripe" : "demo",
  });
}
