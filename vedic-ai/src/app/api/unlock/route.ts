import { sql } from "@/lib/db";
import { getProduct } from "@/lib/products";
import { ensureProfile, resolveUser } from "@/lib/session";
import { getStripe } from "@/lib/stripe";

async function applyProduct(ownerId: string, productId: string) {
  const product = getProduct(productId);
  if (!product) return;

  if (product.plan === "soma") {
    await sql("update profiles set plan = 'soma', updated_at = now() where id = $1", [
      ownerId,
    ]);
  } else if (product.plan === "premium") {
    await sql(
      "update profiles set plan = case when plan = 'soma' then plan else 'premium' end, credits = credits + $1, updated_at = now() where id = $2",
      [product.credits ?? 3, ownerId],
    );
  } else if (product.credits) {
    await sql(
      "update profiles set credits = credits + $1, plan = case when plan = 'free' then 'essential' else plan end, updated_at = now() where id = $2",
      [product.credits, ownerId],
    );
  }
}

export async function POST(request: Request) {
  const user = await resolveUser(request);
  await ensureProfile(user);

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

  const purchases = await sql<{
    id: string;
    owner_id: string;
    product_id: string;
    status: string;
  }>("select id, owner_id, product_id, status from purchases where stripe_session_id = $1", [
    sessionId,
  ]);
  const purchase = purchases[0];
  if (!purchase || purchase.owner_id !== user.id) {
    return Response.json({ error: "Purchase not found" }, { status: 404 });
  }
  if (purchase.status === "paid") {
    const profile = await ensureProfile(user);
    return Response.json({ ok: true, already: true, credits: profile.credits, plan: profile.plan });
  }

  const stripe = getStripe();
  if (sessionId.startsWith("demo_")) {
    // Demo checkout path when Stripe is not configured
  } else if (stripe) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid" && session.status !== "complete") {
      return Response.json({ error: "Payment not complete" }, { status: 402 });
    }
    if (session.metadata?.owner_id && session.metadata.owner_id !== user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
  } else {
    return Response.json({ error: "Cannot verify payment" }, { status: 400 });
  }

  await applyProduct(user.id, purchase.product_id);
  await sql("update purchases set status = 'paid' where id = $1", [purchase.id]);

  const profile = await ensureProfile(user);
  return Response.json(
    { ok: true, credits: profile.credits, plan: profile.plan, productId: purchase.product_id },
    { headers: { "cache-control": "private, no-store" } },
  );
}
