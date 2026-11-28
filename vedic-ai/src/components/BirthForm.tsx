"use client";

import { useState, type FormEvent } from "react";
import { PLACES, findPlace } from "@/lib/places";
import { saveChart, saveReading, spendCredit, getBalance } from "@/lib/storage";
import { computeChart, type VedicChart } from "@/lib/vedic/chart";
import { generateReading, type AiReading, type ReadingTier } from "@/lib/vedic/interpret";

type Props = {
  onResult: (data: {
    chartId: string;
    chart: VedicChart;
    reading: AiReading;
    credits: number;
    plan: string;
  }) => void;
};

export function BirthForm({ onResult }: Props) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("1992-08-15");
  const [birthTime, setBirthTime] = useState("06:24");
  const [birthPlace, setBirthPlace] = useState<string>(PLACES[0].name);
  const [tier, setTier] = useState<ReadingTier>("free");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const place = findPlace(birthPlace);
      if (!place) throw new Error("Choose a birth place from the list.");
      if (!name.trim()) throw new Error("Enter a name.");

      const chart = computeChart({
        name: name.trim().slice(0, 80),
        birthDate,
        birthTime,
        birthPlace: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
        timezoneOffset: place.timezoneOffset,
      });
      const chartId = saveChart(chart);

      const requested = tier;
      if (requested !== "free") {
        const spent = spendCredit(1);
        if (!spent.ok) {
          setError("Not enough credits for that reading. Visit Pricing to unlock.");
          onResult({
            chartId,
            chart,
            reading: {
              tier: "free",
              title: "Chart ready",
              teaser: chart.summary,
              sections: [
                {
                  heading: "Upgrade required",
                  body: "Your kundli is calculated and saved in this browser. Purchase credits or Soma Pass to generate Essential/Premium AI readings.",
                },
              ],
              remedies: [],
              focusAreas: [],
              monetizationHint: "Open Pricing to continue.",
            },
            credits: spent.credits,
            plan: spent.plan,
          });
          return;
        }
      }

      let reading = generateReading(chart, requested === "free" ? "free" : requested);

      if (requested !== "free") {
        try {
          const polishRes = await fetch("/api/polish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chart, reading }),
          });
          if (polishRes.ok) {
            const polished = await polishRes.json();
            if (polished.polished && polished.reading) reading = polished.reading;
          }
        } catch {
          // Optional polish — ignore failures
        }
      }

      saveReading(chartId, reading);
      const balance = getBalance();
      onResult({
        chartId,
        chart,
        reading,
        credits: balance.credits,
        plan: balance.plan,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block text-ink/70">Name</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full border border-[var(--line)] bg-white/80 px-3 py-2.5 outline-none ring-brass focus:ring-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-ink/70">Birth place</span>
          <select
            value={birthPlace}
            onChange={(e) => setBirthPlace(e.target.value)}
            className="w-full border border-[var(--line)] bg-white/80 px-3 py-2.5 outline-none ring-brass focus:ring-2"
          >
            {PLACES.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-ink/70">Birth date</span>
          <input
            required
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full border border-[var(--line)] bg-white/80 px-3 py-2.5 outline-none ring-brass focus:ring-2"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-ink/70">Birth time</span>
          <input
            required
            type="time"
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            className="w-full border border-[var(--line)] bg-white/80 px-3 py-2.5 outline-none ring-brass focus:ring-2"
          />
        </label>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm text-ink/70">Reading depth</legend>
        <div className="flex flex-wrap gap-3">
          {(
            [
              ["free", "Free Moon glimpse"],
              ["essential", "Essential (1 credit)"],
              ["premium", "Premium (1 credit)"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`cursor-pointer border px-3 py-2 text-sm transition ${
                tier === value
                  ? "border-teal bg-teal text-white"
                  : "border-[var(--line)] bg-white/70 hover:border-teal/40"
              }`}
            >
              <input
                type="radio"
                className="sr-only"
                checked={tier === value}
                onChange={() => setTier(value)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={busy}
        className="w-full bg-teal px-5 py-3 text-sm font-medium text-white transition hover:bg-teal-deep disabled:opacity-60 md:w-auto"
      >
        {busy ? "Casting chart…" : "Generate Vedic reading"}
      </button>
    </form>
  );
}
