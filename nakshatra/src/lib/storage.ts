import AsyncStorage from "@react-native-async-storage/async-storage";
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

async function read(): Promise<Store> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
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

async function write(store: Store): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(store));
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function getBalance(): Promise<{ plan: Plan; credits: number }> {
  const s = await read();
  return { plan: s.plan, credits: s.credits };
}

export async function saveChart(chart: VedicChart): Promise<string> {
  const store = await read();
  const id = newId();
  store.charts = [{ id, chart, createdAt: new Date().toISOString() }, ...store.charts].slice(0, 30);
  await write(store);
  return id;
}

export async function saveReading(chartId: string, reading: AiReading): Promise<string> {
  const store = await read();
  const id = newId();
  store.readings = [
    { id, chartId, reading, createdAt: new Date().toISOString() },
    ...store.readings,
  ].slice(0, 50);
  await write(store);
  return id;
}

export async function spendCredit(
  cost = 1,
): Promise<{ ok: true; credits: number; plan: Plan } | { ok: false; credits: number; plan: Plan }> {
  const store = await read();
  if (store.plan === "soma") {
    return { ok: true, credits: store.credits, plan: store.plan };
  }
  if (store.credits < cost) {
    return { ok: false, credits: store.credits, plan: store.plan };
  }
  store.credits -= cost;
  await write(store);
  return { ok: true, credits: store.credits, plan: store.plan };
}

export async function applyProduct(
  productId: ProductId,
  sessionId: string,
): Promise<{ ok: true; already?: boolean; credits: number; plan: Plan } | { ok: false; error: string }> {
  const product = getProduct(productId);
  if (!product) return { ok: false, error: "Unknown product" };

  const store = await read();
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
  await write(store);
  return { ok: true, credits: store.credits, plan: store.plan };
}
