import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { getProduct, type ProductId } from "@/lib/products";
import { ensureProfile, resolveUser } from "@/lib/session";
import { createCheckoutSession } from "@/lib/stripe";

export async function POST(request: Request) {
  const user = await resolveUser(request);
  await ensureProfile(user);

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
    ownerId: user.id,
    origin,
  });

  await sql(
    `insert into purchases (id, owner_id, product_id, amount_cents, status, stripe_session_id)
     values ($1, $2, $3, $4, $5, $6)`,
    [
      randomUUID(),
      user.id,
      product.id,
      product.priceCents,
      session.demo ? "pending_demo" : "pending",
      session.sessionId,
    ],
  );

  return Response.json(
    { url: session.url, sessionId: session.sessionId, demo: Boolean(session.demo) },
    { headers: { "cache-control": "private, no-store" } },
  );
}
