import { randomUUID } from "node:crypto";
import { sql } from "@/lib/db";
import { ensureProfile, resolveUser } from "@/lib/session";
import type { VedicChart } from "@/lib/vedic/chart";
import { generateReading, maybePolishWithLlm, type ReadingTier } from "@/lib/vedic/interpret";

const CREDIT_COST: Record<ReadingTier, number> = {
  free: 0,
  essential: 1,
  premium: 1,
};

export async function POST(request: Request) {
  const user = await resolveUser(request);
  const profile = await ensureProfile(user);

  let body: { chartId?: string; tier?: ReadingTier };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const tier: ReadingTier =
    body.tier === "premium" || body.tier === "essential" || body.tier === "free"
      ? body.tier
      : "free";

  if (!body.chartId) {
    return Response.json({ error: "chartId required" }, { status: 400 });
  }

  const charts = await sql<{ chart_json: VedicChart | string; owner_id: string }>(
    "select chart_json, owner_id from charts where id = $1",
    [body.chartId],
  );
  const row = charts[0];
  if (!row || row.owner_id !== user.id) {
    return Response.json({ error: "Chart not found" }, { status: 404 });
  }

  const chart =
    typeof row.chart_json === "string"
      ? (JSON.parse(row.chart_json) as VedicChart)
      : row.chart_json;

  const cost = CREDIT_COST[tier];
  const unlimited = profile.plan === "soma";

  if (tier !== "free" && !unlimited) {
    if (profile.credits < cost) {
      return Response.json(
        {
          error: "Insufficient credits",
          credits: profile.credits,
          upgrade: "/pricing",
        },
        { status: payment_required_status() },
      );
    }
  }

  let reading = generateReading(chart, tier);
  reading = await maybePolishWithLlm(chart, reading);

  if (tier !== "free" && !unlimited && cost > 0) {
    await sql(
      "update profiles set credits = credits - $1, updated_at = now() where id = $2 and credits >= $1",
      [cost, user.id],
    );
  }

  const readingId = randomUUID();
  await sql(
    `insert into readings (id, owner_id, chart_id, tier, title, content_json)
     values ($1, $2, $3, $4, $5, $6)`,
    [readingId, user.id, body.chartId, tier, reading.title, JSON.stringify(reading)],
  );

  const updated = await sql<{ credits: number; plan: string }>(
    "select credits, plan from profiles where id = $1",
    [user.id],
  );

  return Response.json(
    {
      readingId,
      reading,
      credits: updated[0]?.credits ?? profile.credits,
      plan: updated[0]?.plan ?? profile.plan,
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}

function payment_required_status(): number {
  return 402;
}
