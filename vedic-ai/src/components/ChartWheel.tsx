"use client";

import type { VedicChart } from "@/lib/vedic/chart";

export function ChartWheel({ chart }: { chart: VedicChart }) {
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const outer = 140;
  const inner = 88;

  return (
    <div className="relative mx-auto w-full max-w-[320px]">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full">
        <circle cx={cx} cy={cy} r={outer} fill="none" stroke="rgba(184,137,59,0.55)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={inner} fill="rgba(14,59,55,0.08)" stroke="rgba(26,92,85,0.35)" strokeWidth="1" />
        <g className="orbit-ring origin-center" style={{ transformOrigin: `${cx}px ${cy}px` }}>
          {chart.planets.map((p, i) => {
            const angle = ((p.longitude - 90) * Math.PI) / 180;
            const r = outer - 18;
            const x = cx + r * Math.cos(angle);
            const y = cy + r * Math.sin(angle);
            return (
              <g key={p.planet}>
                <circle cx={x} cy={y} r={4} fill={i % 2 ? "#b8893b" : "#1a5c55"} />
              </g>
            );
          })}
        </g>
        {Array.from({ length: 12 }).map((_, i) => {
          const a = ((i * 30 - 90) * Math.PI) / 180;
          const x2 = cx + outer * Math.cos(a);
          const y2 = cy + outer * Math.sin(a);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x2}
              y2={y2}
              stroke="rgba(16,42,39,0.12)"
              strokeWidth="1"
            />
          );
        })}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          className="fill-ink"
          style={{ fontSize: 14, fontFamily: "var(--font-display)" }}
        >
          {chart.lagna}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          style={{ fontSize: 11, fill: "#2a3d3a" }}
        >
          Lagna
        </text>
      </svg>
      <div className="pointer-events-none absolute inset-0 pulse-soft rounded-full bg-[radial-gradient(circle,rgba(184,137,59,0.12),transparent_60%)]" />
    </div>
  );
}
