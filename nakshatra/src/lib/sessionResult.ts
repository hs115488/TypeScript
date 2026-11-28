import type { VedicChart } from "./vedic/chart";
import type { AiReading } from "./vedic/interpret";

export type SessionResult = {
  chartId: string;
  chart: VedicChart;
  reading: AiReading;
  credits: number;
  plan: string;
};

let current: SessionResult | null = null;

export function setSessionResult(result: SessionResult) {
  current = result;
}

export function getSessionResult(): SessionResult | null {
  return current;
}
