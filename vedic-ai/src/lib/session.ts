import { cookies } from "next/headers";
import { getIdentity } from "../../cursor/identity";
import { sql } from "./db";
import { randomUUID, createHmac, timingSafeEqual } from "node:crypto";

const GUEST_COOKIE = "nakshatra_guest";

function guestSecret(): string {
  return process.env.SESSION_SECRET?.trim() || "nakshatra-dev-session-secret";
}

function sign(value: string): string {
  return createHmac("sha256", guestSecret()).update(value).digest("hex");
}

function packGuest(id: string): string {
  return `${id}.${sign(id)}`;
}

function unpackGuest(raw: string | undefined): string | null {
  if (!raw) return null;
  const [id, sig] = raw.split(".");
  if (!id || !sig) return null;
  const expected = sign(id);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  return id;
}

export type AppUser = {
  id: string;
  email: string;
  name: string;
  kind: "person" | "guest";
};

export async function resolveUser(request: Request): Promise<AppUser> {
  const identity = await getIdentity(request);
  if (identity.verified && identity.kind === "person") {
    return {
      id: identity.sub,
      email: identity.email || "",
      name: identity.name || "Seeker",
      kind: "person",
    };
  }

  const jar = await cookies();
  const existing = unpackGuest(jar.get(GUEST_COOKIE)?.value);
  if (existing) {
    return { id: existing, email: "", name: "Guest seeker", kind: "guest" };
  }

  const id = `guest:${randomUUID()}`;
  jar.set(GUEST_COOKIE, packGuest(id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return { id, email: "", name: "Guest seeker", kind: "guest" };
}

export async function ensureProfile(user: AppUser): Promise<{
  id: string;
  plan: string;
  credits: number;
  email: string;
  display_name: string;
}> {
  const rows = await sql<{
    id: string;
    plan: string;
    credits: number;
    email: string;
    display_name: string;
  }>("select id, plan, credits, email, display_name from profiles where id = $1", [
    user.id,
  ]);
  if (rows[0]) return rows[0];

  await sql(
    `insert into profiles (id, email, display_name, plan, credits)
     values ($1, $2, $3, 'free', 1)
     on conflict (id) do nothing`,
    [user.id, user.email, user.name],
  );
  return {
    id: user.id,
    plan: "free",
    credits: 1,
    email: user.email,
    display_name: user.name,
  };
}
