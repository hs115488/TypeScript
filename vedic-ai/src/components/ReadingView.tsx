"use client";

import Link from "next/link";
import type { VedicChart } from "@/lib/vedic/chart";
import type { AiReading } from "@/lib/vedic/interpret";
import { ChartWheel } from "./ChartWheel";

export function ReadingView({
  chart,
  reading,
  credits,
  plan,
}: {
  chart: VedicChart;
  reading: AiReading;
  credits: number;
  plan: string;
}) {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="space-y-6">
        <ChartWheel chart={chart} />
        <div className="border border-[var(--line)] bg-white/70 p-5">
          <p className="font-display text-2xl">{chart.name}</p>
          <p className="mt-1 text-sm text-ink/70">
            {chart.birthPlace} · {chart.birthDate} · {chart.birthTime}
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-ink/50">Lagna</dt>
              <dd>
                {chart.lagna} ({chart.lagnaEn})
              </dd>
            </div>
            <div>
              <dt className="text-ink/50">Moon</dt>
              <dd>
                {chart.moonNakshatra} / {chart.moonRashi}
              </dd>
            </div>
            <div>
              <dt className="text-ink/50">Sun</dt>
              <dd>{chart.sunRashi}</dd>
            </div>
            <div>
              <dt className="text-ink/50">Ayanamsa</dt>
              <dd>{chart.ayanamsa}°</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink/50">
            Plan: {plan} · Credits: {credits}
          </p>
        </div>
        <div className="overflow-x-auto border border-[var(--line)] bg-white/70">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="border-b border-[var(--line)] text-ink/50">
              <tr>
                <th className="px-3 py-2 font-medium">Graha</th>
                <th className="px-3 py-2 font-medium">Rashi</th>
                <th className="px-3 py-2 font-medium">Nakshatra</th>
                <th className="px-3 py-2 font-medium">House</th>
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((p) => (
                <tr key={p.planet} className="border-b border-[var(--line)]/60">
                  <td className="px-3 py-2">{p.sanskrit}</td>
                  <td className="px-3 py-2">{p.rashi}</td>
                  <td className="px-3 py-2">
                    {p.nakshatra} p{p.pada}
                  </td>
                  <td className="px-3 py-2">{p.house}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </aside>

      <article className="space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass">
            {reading.tier} reading
          </p>
          <h2 className="font-display mt-2 text-3xl md:text-4xl">{reading.title}</h2>
          <p className="mt-3 max-w-2xl text-ink/75">{reading.teaser}</p>
        </div>

        {reading.sections.map((section) => (
          <section key={section.heading} className="border-t border-[var(--line)] pt-5">
            <h3 className="font-display text-xl">{section.heading}</h3>
            <p className={`mt-2 leading-relaxed text-ink/80 ${section.locked ? "locked-blur" : ""}`}>
              {section.body}
            </p>
            {section.locked ? (
              <Link
                href="/pricing"
                className="mt-3 inline-block text-sm font-medium text-teal underline-offset-4 hover:underline"
              >
                Unlock full AI reading →
              </Link>
            ) : null}
          </section>
        ))}

        {reading.remedies.length > 0 ? (
          <section className="border-t border-[var(--line)] pt-5">
            <h3 className="font-display text-xl">Living remedies</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-ink/80">
              {reading.remedies.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="border border-brass/30 bg-[rgba(184,137,59,0.08)] px-4 py-3 text-sm text-ink/80">
          {reading.monetizationHint}{" "}
          <Link href="/pricing" className="font-medium text-teal underline-offset-2 hover:underline">
            See plans
          </Link>
        </p>
      </article>
    </div>
  );
}
