"use client";

import { useEffect, useState } from "react";
import { BirthForm } from "@/components/BirthForm";
import { ReadingView } from "@/components/ReadingView";
import { SiteHeader } from "@/components/SiteHeader";
import type { VedicChart } from "@/lib/vedic/chart";
import type { AiReading } from "@/lib/vedic/interpret";

export default function ChartPage() {
  const [result, setResult] = useState<{
    chartId: string;
    chart: VedicChart;
    reading: AiReading;
    credits: number;
    plan: string;
  } | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [plan, setPlan] = useState("free");

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        setCredits(d.credits);
        setPlan(d.plan);
      })
      .catch(() => undefined);
  }, [result]);

  return (
    <main className="min-h-screen bg-paper">
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl md:text-5xl">Cast your kundli</h1>
          <p className="mt-3 text-ink/70">
            Enter birth details for a sidereal chart and AI reading. You start with 1 free credit.
            {credits !== null ? (
              <span className="ml-1 font-medium text-teal">
                Balance: {credits} · Plan: {plan}
              </span>
            ) : null}
          </p>
        </div>

        <div className="mt-8 border border-[var(--line)] bg-white/60 p-5 md:p-8">
          <BirthForm onResult={setResult} />
        </div>

        {result ? (
          <div className="mt-12">
            <ReadingView
              chart={result.chart}
              reading={result.reading}
              credits={result.credits}
              plan={result.plan}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
}
