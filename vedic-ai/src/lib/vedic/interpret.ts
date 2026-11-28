import type { VedicChart } from "./chart";
import type { PlanetName } from "./constants";

export type ReadingTier = "free" | "essential" | "premium";

export type ReadingSection = {
  heading: string;
  body: string;
  locked?: boolean;
};

export type AiReading = {
  tier: ReadingTier;
  title: string;
  teaser: string;
  sections: ReadingSection[];
  remedies: string[];
  focusAreas: string[];
  monetizationHint: string;
};

const HOUSE_THEMES: Record<number, string> = {
  1: "self-expression, vitality, and how others first meet you",
  2: "speech, savings, family resources, and values",
  3: "courage, siblings, short journeys, and skill-building",
  4: "home, emotional roots, mother, and inner peace",
  5: "creativity, romance, children, and speculative intelligence",
  6: "daily work, health routines, service, and competition",
  7: "partnerships, marriage, clients, and public agreements",
  8: "transformation, shared assets, research, and longevity",
  9: "dharma, mentors, long travel, and higher learning",
  10: "career visibility, authority, and public karma",
  11: "gains, networks, aspirations, and elder siblings",
  12: "release, foreign lands, solitude, and spiritual expenditure",
};

const PLANET_VOICE: Record<PlanetName, string> = {
  Sun: "authority, clarity, and fatherly fire",
  Moon: "emotional weather, intuition, and care rhythms",
  Mars: "drive, conflict heat, and decisive action",
  Mercury: "commerce of ideas, wit, and adaptable speech",
  Jupiter: "expansion, wisdom, and protective grace",
  Venus: "beauty, pleasure, alliance, and aesthetic taste",
  Saturn: "discipline, delay that builds strength, and earned structure",
  Rahu: "ambition, unconventional desire, and worldly acceleration",
  Ketu: "detachment, insight flashes, and karmic completion",
};

function personalityFromLagna(chart: VedicChart): string {
  const lords: Record<string, string> = {
    Mesha: "You lead with initiative. First impressions favor bold beginnings over careful polish.",
    Vrishabha: "You stabilize rooms. People trust your pace and the sensory intelligence of your choices.",
    Mithuna: "Curiosity is your compass. You gather signals quickly and translate them into conversation.",
    Karka: "You protect what matters. Mood and memory shape your strategy more than spectacle.",
    Simha: "You radiate presence. Recognition fuels you, and dignity is non-negotiable.",
    Kanya: "You refine systems. Service and precision are how love becomes visible.",
    Tula: "You balance poles. Harmony is not passivity — it is skilled negotiation.",
    Vrishchika: "You probe depth. Intensity is a gift when aimed at transformation, not control.",
    Dhanu: "You seek horizon. Belief and adventure keep your spirit from shrinking.",
    Makara: "You climb patiently. Status is earned stone by stone, not wished into being.",
    Kumbha: "You innovate socially. Progress matters more than pedigree.",
    Meena: "You sense the unseen. Compassion and imagination are your quiet power tools.",
  };
  return lords[chart.lagna] ?? "Your Lagna sets a distinctive life tempo.";
}

function careerFromTenth(chart: VedicChart): string {
  const tenth = chart.houses[9];
  const occupants = chart.planets.filter((p) => p.house === 10).map((p) => p.planet);
  const base = `The 10th house falls in ${tenth.rashi} (${tenth.rashiEn}), ruled by ${tenth.lord}. This colors reputation through ${HOUSE_THEMES[10]}.`;
  if (occupants.length === 0) {
    return `${base} No planet sits directly in the 10th in this approximate chart — career themes flow through the lord ${tenth.lord}'s placement and aspects.`;
  }
  return `${base} Occupied by ${occupants.join(", ")}, work life currently emphasizes ${occupants
    .map((p) => PLANET_VOICE[p])
    .join("; ")}.`;
}

function relationshipFromSeventh(chart: VedicChart): string {
  const seventh = chart.houses[6];
  const occupants = chart.planets.filter((p) => p.house === 7);
  let text = `Partnership house (7th) is ${seventh.rashi}, inviting allies who resonate with ${HOUSE_THEMES[7]}.`;
  if (occupants.length) {
    text += ` ${occupants.map((p) => `${p.planet} there accents ${PLANET_VOICE[p.planet]}`).join(" ")}.`;
  } else {
    text += ` Empty of planets, the 7th still speaks through its lord ${seventh.lord}.`;
  }
  return text;
}

function moonStory(chart: VedicChart): string {
  const moon = chart.planets.find((p) => p.planet === "Moon")!;
  return `Moon in ${moon.nakshatra} (pada ${moon.pada}) within ${moon.rashi} nourishes you through ${HOUSE_THEMES[moon.house]}. Nakshatra lord ${moon.nakshatraLord} sets the emotional soundtrack.`;
}

function freeTeaser(chart: VedicChart): AiReading {
  const moon = chart.planets.find((p) => p.planet === "Moon")!;
  return {
    tier: "free",
    title: "Moon Mirror — Free Glimpse",
    teaser: `${chart.name}, your Moon rests in ${moon.nakshatra}, coloring daily mood and intuition.`,
    sections: [
      {
        heading: "Today's lunar note",
        body: moonStory(chart),
      },
      {
        heading: "Lagna snapshot",
        body: personalityFromLagna(chart),
      },
      {
        heading: "Full planetary dossier",
        body: "Unlock Essential or Premium to reveal house-by-house AI interpretation, career vector, relationship map, and remedial guidance.",
        locked: true,
      },
    ],
    remedies: ["Sit with the Moon for three quiet breaths before sleep."],
    focusAreas: ["Emotional rhythm", "Self-presence"],
    monetizationHint: "Upgrade to Essential ($12) for a complete AI kundli narrative.",
  };
}

function essentialReading(chart: VedicChart): AiReading {
  return {
    tier: "essential",
    title: "Essential Kundli — AI Narrative",
    teaser: chart.summary,
    sections: [
      { heading: "Lagna & life style", body: personalityFromLagna(chart) },
      { heading: "Chandra (Moon) path", body: moonStory(chart) },
      { heading: "Karma of work", body: careerFromTenth(chart) },
      { heading: "Alliance field", body: relationshipFromSeventh(chart) },
      {
        heading: "Planetary map",
        body: chart.planets
          .map(
            (p) =>
              `${p.sanskrit} (${p.planet}) in ${p.rashi} / house ${p.house} — ${PLANET_VOICE[p.planet]}.`,
          )
          .join(" "),
      },
    ],
    remedies: [
      "Offer water to a living plant on Monday mornings.",
      `Honor ${chart.houses[0].lord} energy with a weekly focused practice.`,
    ],
    focusAreas: ["Career vector", "Partnership tone", "Emotional weather"],
    monetizationHint: "Go Premium ($29) for remedies, dasha-style timing cues, and a 12-house deep dive.",
  };
}

function premiumReading(chart: VedicChart): AiReading {
  const houseSections: ReadingSection[] = chart.houses.map((h) => {
    const here = chart.planets.filter((p) => p.house === h.house);
    const occupants =
      here.length === 0
        ? `No planet occupies house ${h.house}; themes operate through lord ${h.lord}.`
        : here.map((p) => `${p.planet} at ${p.degreeInSign.toFixed(1)}° ${p.rashi}`).join("; ");
    return {
      heading: `Bhava ${h.house} — ${h.rashiEn}`,
      body: `House ${h.house} in ${h.rashi} governs ${HOUSE_THEMES[h.house]}. ${occupants}`,
    };
  });

  return {
    tier: "premium",
    title: "Premium Jyotish — Full AI Kundli",
    teaser: `${chart.summary} Ayanamsa (Lahiri approx.): ${chart.ayanamsa}°.`,
    sections: [
      { heading: "Soul synopsis", body: personalityFromLagna(chart) },
      { heading: "Mind & Moon", body: moonStory(chart) },
      { heading: "Public karma", body: careerFromTenth(chart) },
      { heading: "Relating style", body: relationshipFromSeventh(chart) },
      ...houseSections,
      {
        heading: "Timing cue (simplified)",
        body: `With Moon nakshatra lord ${chart.planets.find((p) => p.planet === "Moon")!.nakshatraLord}, the near-term growth edge is learning the medicine of ${PLANET_VOICE[chart.planets.find((p) => p.planet === "Moon")!.nakshatraLord as PlanetName]}. Treat the next 90 days as a laboratory for that planet's healthier expression.`,
      },
    ],
    remedies: [
      "Light a pure ghee or beeswax lamp at dusk once a week while naming one gratitude.",
      "Donate quietly to a cause linked to your 6th-house themes (service & health).",
      "Journal three lines each Sunday: what to release (Ketu), what to pursue (Rahu), what to stabilize (Saturn).",
      `Wear or keep near a simple token of ${chart.houses[0].lord} on days you need Lagna strength.`,
    ],
    focusAreas: [
      "12-house architecture",
      "Remedial living",
      "Career & dharma alignment",
      "Relationship patterns",
    ],
    monetizationHint: "Subscribe to Soma Pass for unlimited premium regenerations and saved charts.",
  };
}

export function generateReading(chart: VedicChart, tier: ReadingTier): AiReading {
  if (tier === "premium") return premiumReading(chart);
  if (tier === "essential") return essentialReading(chart);
  return freeTeaser(chart);
}

/** Optional live LLM polish when OPENAI_API_KEY is set; falls back silently. */
export async function maybePolishWithLlm(
  chart: VedicChart,
  reading: AiReading,
): Promise<AiReading> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key || reading.tier === "free") return reading;

  try {
    const prompt = {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a respectful Vedic astrology writer. Rewrite the JSON sections' body fields in warm, precise English. Keep headings. Do not invent exact dasha dates. Return valid JSON with the same shape: { sections: [{ heading, body }], remedies: string[], teaser: string }.",
        },
        {
          role: "user",
          content: JSON.stringify({
            chartSummary: chart.summary,
            teaser: reading.teaser,
            sections: reading.sections.filter((s) => !s.locked),
            remedies: reading.remedies,
          }),
        },
      ],
      temperature: 0.7,
    };

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(prompt),
    });
    if (!res.ok) return reading;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = data.choices?.[0]?.message?.content ?? "";
    const jsonStart = raw.indexOf("{");
    const jsonEnd = raw.lastIndexOf("}");
    if (jsonStart < 0 || jsonEnd < 0) return reading;
    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as {
      teaser?: string;
      sections?: ReadingSection[];
      remedies?: string[];
    };
    return {
      ...reading,
      teaser: parsed.teaser ?? reading.teaser,
      sections: parsed.sections?.length
        ? [
            ...parsed.sections,
            ...reading.sections.filter((s) => s.locked),
          ]
        : reading.sections,
      remedies: parsed.remedies?.length ? parsed.remedies : reading.remedies,
    };
  } catch {
    return reading;
  }
}
