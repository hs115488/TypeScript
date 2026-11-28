export type PropertyType = "apartment" | "cabin" | "house" | "loft";

export type ListingInput = {
  propertyName: string;
  city: string;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  vibe: string;
  highlights: string;
  nightlyGoal: number;
};

export type PhotoPlan = {
  room: string;
  beforeNote: string;
  afterNote: string;
  compliance: string;
  image: string;
};

export type ListingKit = {
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  houseRules: string[];
  welcomeNote: string;
  pricing: {
    suggestedNightly: number;
    weekendBump: number;
    weeklyDiscount: number;
    rationale: string;
  };
  seoTags: string[];
  photos: PhotoPlan[];
  score: number;
};

export const SAMPLE_INPUT: ListingInput = {
  propertyName: "Cedar & Clay Loft",
  city: "Asheville, NC",
  propertyType: "loft",
  bedrooms: 2,
  bathrooms: 1,
  maxGuests: 4,
  vibe: "Warm modern cabin energy with city walkability",
  highlights: "Floor-to-ceiling windows, record player, walk to coffee, mountain light at golden hour",
  nightlyGoal: 189,
};

export const PROPERTY_TYPES: { value: PropertyType; label: string }[] = [
  { value: "apartment", label: "Apartment" },
  { value: "cabin", label: "Cabin" },
  { value: "house", label: "House" },
  { value: "loft", label: "Loft" },
];

export const VIBE_PRESETS = [
  "Quiet design retreat for remote workers",
  "Family basecamp near parks and markets",
  "Romantic hideaway with soft evening light",
  "Warm modern cabin energy with city walkability",
];

// Order matches photo cards: living, bedroom, kitchen, bath, outdoor, detail
const ROOM_IMAGES = [
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80", // living room
  "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80", // bedroom
  "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?auto=format&fit=crop&w=1200&q=80", // kitchen
  "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80", // bathroom
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80", // exterior / arrival
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80", // texture / detail
];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function titleCaseCity(city: string) {
  return city.trim() || "your city";
}

export function generateListingKit(input: ListingInput): ListingKit {
  const city = titleCaseCity(input.city);
  const typeLabel =
    PROPERTY_TYPES.find((p) => p.value === input.propertyType)?.label.toLowerCase() ??
    "stay";
  const name = input.propertyName.trim() || `The ${city.split(",")[0]} ${typeLabel}`;
  const suggestedNightly = clamp(
    Math.round((input.nightlyGoal || 160) * (1 + input.bedrooms * 0.04)),
    79,
    899,
  );

  const photos: PhotoPlan[] = [
    {
      room: "Hero — living room",
      beforeNote: "Phone shot, mixed daylight, clutter on coffee table",
      afterNote: "Straightened verticals, recovered window detail, soft warm white balance",
      compliance: "Photographic correction only — no added furniture or amenities",
      image: ROOM_IMAGES[0],
    },
    {
      room: "Primary bedroom",
      beforeNote: "Dim corner, wrinkled duvet, cords visible",
      afterNote: "Lifted shadows, tightened crop, subtle declutter of transient items",
      compliance: "Safe declutter; fixtures and layout unchanged",
      image: ROOM_IMAGES[1],
    },
    {
      room: "Kitchen",
      beforeNote: "Harsh overhead light, yellow cast",
      afterNote: "Neutralized color, sharpened surfaces, even exposure across counters",
      compliance: "Color and exposure only",
      image: ROOM_IMAGES[2],
    },
    {
      room: "Bathroom",
      beforeNote: "Fogged mirror, tight angle",
      afterNote: "Cleared reflections, widened feel via lens correction, crisp whites",
      compliance: "No damage removed; no fixtures added",
      image: ROOM_IMAGES[3],
    },
    {
      room: "Outdoor / arrival",
      beforeNote: "Underexposed dusk shot",
      afterNote: "Balanced twilight exposure without sky replacement",
      compliance: "No fake views or landscaping edits",
      image: ROOM_IMAGES[4],
    },
    {
      room: "Detail — texture & welcome",
      beforeNote: "Flat detail of books / textiles",
      afterNote: "Contrast for tactile materials; guest-first framing",
      compliance: "Shows items present in the stay",
      image: ROOM_IMAGES[5],
    },
  ];

  const vibe = input.vibe.trim() || "a calm, well-designed place to land";
  const highlights =
    input.highlights.trim() ||
    "thoughtful light, a real kitchen, and an easy walk to coffee";

  return {
    title: `${name} — ${input.bedrooms}BR ${typeLabel} in ${city.split(",")[0]}`,
    subtitle: `Wake up to ${vibe.toLowerCase()}. Built for ${input.maxGuests} guests who want ${highlights.toLowerCase()}.`,
    description: [
      `Welcome to ${name}, a ${input.bedrooms}-bedroom ${typeLabel} in ${city} designed for unhurried stays.`,
      ``,
      `The space centers on ${highlights}. Natural light does most of the staging — mornings feel open, evenings settle soft.`,
      ``,
      `Sleeps ${input.maxGuests} across ${input.bedrooms} bedroom${input.bedrooms === 1 ? "" : "s"} and ${input.bathrooms} bath${input.bathrooms === 1 ? "" : "s"}. The kitchen is guest-ready (coffee, cookware, basics), Wi‑Fi is reliable for remote work, and the layout gives everyone a quiet corner.`,
      ``,
      `Whether you are in town for the weekend or a longer stretch, ${name} is the kind of listing guests bookmark — clear photos, honest amenities, and a stay that matches the page.`,
    ].join("\n"),
    bullets: [
      `${input.bedrooms} bedroom${input.bedrooms === 1 ? "" : "s"} · ${input.bathrooms} bath · sleeps ${input.maxGuests}`,
      `Design-forward ${typeLabel} with ${vibe.toLowerCase()}`,
      `Fast Wi‑Fi + dedicated work nook`,
      `Self check-in with a clear arrival guide`,
      `Stocked coffee setup and full kitchen basics`,
      `Walkable pocket of ${city.split(",")[0]}`,
    ],
    houseRules: [
      "Quiet hours 10pm–8am — neighbors matter",
      "No parties or unregistered guests",
      "Shoes off in living areas when noted in the guide",
      "Leave dishes in the dishwasher; trash to the marked bins",
    ],
    welcomeNote: `Hi — glad you found ${name}. Lockbox code and Wi‑Fi are in your message thread. Coffee is on the counter; the good mugs are in the left cabinet. If anything feels off, text us — we reply fast. Enjoy ${city.split(",")[0]}.`,
    pricing: {
      suggestedNightly,
      weekendBump: Math.round(suggestedNightly * 0.12),
      weeklyDiscount: 12,
      rationale: `Anchored to your $${input.nightlyGoal || suggestedNightly} goal, then tuned for a ${input.bedrooms}BR ${typeLabel} in ${city}. Weekends +$${Math.round(suggestedNightly * 0.12)}; 7+ nights get 12% off to lift occupancy without racing to the bottom.`,
    },
    seoTags: [
      `${city.split(",")[0]} ${typeLabel} rental`,
      `design ${typeLabel} ${city.split(",")[0]}`,
      `${input.bedrooms} bedroom Airbnb ${city.split(",")[0]}`,
      `weekend getaway ${city.split(",")[0]}`,
    ],
    photos,
    score: clamp(82 + input.bedrooms * 2 + (input.highlights.length > 40 ? 6 : 2), 84, 97),
  };
}

export const SUCCESS_STORIES = [
  {
    founder: "Pieter Levels",
    products: "PhotoAI, InteriorAI, RemoteOK",
    revenue: "~$3M/yr portfolio",
    lesson: "Niche AI that replaces a photographer, priced on credits, shipped solo.",
  },
  {
    founder: "Danny Postma",
    products: "HeadshotPro",
    revenue: "~$300K MRR",
    lesson: "One painful, expensive professional service. SEO + clear before/after.",
  },
  {
    founder: "Marc Lou",
    products: "ShipFast + micro-SaaS portfolio",
    revenue: "$1M+ in 2025",
    lesson: "Ship many small products; double down on what converts.",
  },
  {
    founder: "Refined Listings",
    products: "AI virtual staging",
    revenue: "~$24–38K/mo",
    lesson: "Vertical photo AI for real estate — same wedge, different buyer.",
  },
];

export const PRICING = [
  {
    name: "Starter",
    price: 39,
    credits: 1,
    detail: "One full listing kit — 6 photo passes, copy, pricing, welcome note",
    cta: "Launch one listing",
    featured: false,
  },
  {
    name: "Host",
    price: 99,
    credits: 3,
    detail: "Three kits for seasonal refreshes or a small portfolio",
    cta: "Most hosts start here",
    featured: true,
  },
  {
    name: "Portfolio",
    price: 249,
    credits: 10,
    detail: "Property managers — priority queue + CSV amenity export",
    cta: "Scale your portfolio",
    featured: false,
  },
];
