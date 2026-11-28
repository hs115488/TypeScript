import { ensureProfile, resolveUser } from "@/lib/session";
import { stripeConfigured } from "@/lib/stripe";

export async function GET(request: Request) {
  const user = await resolveUser(request);
  const profile = await ensureProfile(user);
  return Response.json(
    {
      user: {
        id: profile.id,
        name: profile.display_name,
        email: profile.email,
        kind: user.kind,
      },
      plan: profile.plan,
      credits: profile.credits,
      payments: stripeConfigured() ? "stripe" : "demo",
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
