import { getProduct, type ProductId } from "./products";
import type { VedicChart } from "./vedic/chart";
import type { AiReading } from "./vedic/interpret";

const KEY = "nakshatra.v1";

export type Plan = "free" | "essential" | "premium" | "soma";

export type StoredChart = {
  id: string;
  chart: VedicChart;
  createdAt: string;
};

export type StoredReading = {
  id: string;
  chartId: string;
  reading: AiReading;
  createdAt: string;
};

export type Store = {
  plan: Plan;
  credits: number;
  charts: StoredChart[];
  readings: StoredReading[];
  appliedSessions: string[];
};

const DEFAULT: Store = {
  plan: "free",
  credits: 1,
  charts: [],
  readings: [],
  appliedSessions: [],
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadStore(): Store {
  if (!canUseStorage()) return { ...DEFAULT, charts: [], readings: [], appliedSessions: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw) as Partial<Store>;
    return {
      plan: parsed.plan ?? "free",
      credits: typeof parsed.credits === "number" ? parsed.credits : 1,
      charts: Array.isArray(parsed.charts) ? parsed.charts : [],
      readings: Array.isArray(parsed.readings) ? parsed.readings : [],
      appliedSessions: Array.isArray(parsed.appliedSessions) ? parsed.appliedSessions : [],
    };
  } catch {
    return { ...DEFAULT };
  }
}

export function saveStore(store: Store): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(KEY, JSON.stringify(store));
}

function newId(): string {
  return crypto.randomUUID();
}

export function getBalance(): { plan: Plan; credits: number } {
  const s = loadStore();
  return { plan: s.plan, credits: s.credits };
}

export function saveChart(chart: VedicChart): string {
  const store = loadStore();
  const id = newId();
  store.charts = [{ id, chart, createdAt: new Date().toISOString() }, ...store.charts].slice(0, 30);
  saveStore(store);
  return id;
}

export function saveReading(chartId: string, reading: AiReading): string {
  const store = loadStore();
  const id = newId();
  store.readings = [
    { id, chartId, reading, createdAt: new Date().toISOString() },
    ...store.readings,
  ].slice(0, 50);
  saveStore(store);
  return id;
}

export function spendCredit(cost = 1): { ok: true; credits: number; plan: Plan } | { ok: false; credits: number; plan: Plan } {
  const store = loadStore();
  if (store.plan === "soma") {
    return { ok: true, credits: store.credits, plan: store.plan };
  }
  if (store.credits < cost) {
    return { ok: false, credits: store.credits, plan: store.plan };
  }
  store.credits -= cost;
  saveStore(store);
  return { ok: true, credits: store.credits, plan: store.plan };
}

export function applyProduct(
  productId: ProductId,
  sessionId: string,
): { ok: true; already?: boolean; credits: number; plan: Plan } | { ok: false; error: string } {
  const product = getProduct(productId);
  if (!product) return { ok: false, error: "Unknown product" };

  const store = loadStore();
  if (store.appliedSessions.includes(sessionId)) {
    return { ok: true, already: true, credits: store.credits, plan: store.plan };
  }

  if (product.plan === "soma") {
    store.plan = "soma";
  } else if (product.plan === "premium") {
    if (store.plan !== "soma") store.plan = "premium";
    store.credits += product.credits ?? 3;
  } else if (product.credits) {
    store.credits += product.credits;
    if (store.plan === "free") store.plan = "essential";
  }

  store.appliedSessions = [sessionId, ...store.appliedSessions].slice(0, 100);
  saveStore(store);
  return { ok: true, credits: store.credits, plan: store.plan };
}

export function paymentsMode(): "stripe" | "demo" {
  // Client cannot see secret keys; checkout API reports mode. Default demo until probed.
  return "demo";
}
