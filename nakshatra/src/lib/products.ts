export type ProductId =
  | "essential_reading"
  | "premium_reading"
  | "soma_pass"
  | "credit_pack";

export type Product = {
  id: ProductId;
  name: string;
  priceCents: number;
  blurb: string;
  credits?: number;
  plan?: "essential" | "premium" | "soma";
  badge?: string;
  features: string[];
};

export const PRODUCTS: Product[] = [
  {
    id: "essential_reading",
    name: "Essential Kundli",
    priceCents: 1200,
    blurb: "Complete AI narrative of Lagna, Moon, career, and relationships.",
    credits: 1,
    plan: "essential",
    features: ["Full chart save", "AI essential reading", "Email-ready export"],
  },
  {
    id: "premium_reading",
    name: "Premium Jyotish",
    priceCents: 2900,
    blurb: "Twelve-house deep dive, remedies, and timing cues.",
    credits: 3,
    plan: "premium",
    badge: "Best insight",
    features: [
      "Everything in Essential",
      "12-bhava AI dossier",
      "Remedial living guide",
      "Priority regeneration",
    ],
  },
  {
    id: "soma_pass",
    name: "Soma Pass",
    priceCents: 999,
    blurb: "Monthly unlimited premium regenerations for serious seekers.",
    plan: "soma",
    badge: "Best value",
    features: [
      "Unlimited premium readings",
      "Saved charts library",
      "New moon briefing",
      "Cancel anytime",
    ],
  },
  {
    id: "credit_pack",
    name: "3 Reading Credits",
    priceCents: 2499,
    blurb: "Flexible credits for Essential or Premium unlocks.",
    credits: 3,
    features: ["3 premium-grade credits", "Never expires", "Share across charts"],
  },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
