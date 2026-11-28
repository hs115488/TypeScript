import { randomUUID } from "node:crypto";
import { computeChart } from "@/lib/vedic/chart";
import { findPlace } from "@/lib/places";
import { sql } from "@/lib/db";
import { ensureProfile, resolveUser } from "@/lib/session";

export async function POST(request: Request) {
  const user = await resolveUser(request);
  await ensureProfile(user);

  let body: {
    name?: string;
    birthDate?: string;
    birthTime?: string;
    birthPlace?: string;
    save?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = (body.name ?? "").trim().slice(0, 80);
  const birthDate = (body.birthDate ?? "").trim();
  const birthTime = (body.birthTime ?? "").trim();
  const birthPlace = (body.birthPlace ?? "").trim();

  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || !/^\d{2}:\d{2}$/.test(birthTime)) {
    return Response.json(
      { error: "Provide name, birthDate (YYYY-MM-DD), and birthTime (HH:MM)." },
      { status: 400 },
    );
  }

  const place = findPlace(birthPlace);
  if (!place) {
    return Response.json({ error: "Choose a birth place from the list." }, { status: 400 });
  }

  const chart = computeChart({
    name,
    birthDate,
    birthTime,
    birthPlace: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    timezoneOffset: place.timezoneOffset,
  });

  let chartId: string | null = null;
  if (body.save !== false) {
    chartId = randomUUID();
    await sql(
      `insert into charts (id, owner_id, name, birth_date, birth_time, birth_place, latitude, longitude, timezone_offset, chart_json)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        chartId,
        user.id,
        name,
        birthDate,
        birthTime,
        place.name,
        place.latitude,
        place.longitude,
        place.timezoneOffset,
        JSON.stringify(chart),
      ],
    );
  }

  return Response.json(
    { chartId, chart },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function GET(request: Request) {
  const user = await resolveUser(request);
  await ensureProfile(user);
  const rows = await sql<{
    id: string;
    name: string;
    birth_date: string;
    birth_place: string;
    created_at: string;
  }>(
    `select id, name, birth_date::text, birth_place, created_at::text
     from charts where owner_id = $1 order by created_at desc limit 20`,
    [user.id],
  );
  return Response.json(
    { charts: rows },
    { headers: { "cache-control": "private, no-store" } },
  );
}
