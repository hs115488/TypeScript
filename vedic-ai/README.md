# Nakshatra — Vedic AI Astrology

Monetizable Vedic (sidereal) astrology web app with **localStorage-only** persistence:

- Free Moon / Lagna glimpse
- Paid Essential & Premium AI kundli readings (credits)
- Soma Pass monthly unlimited plan
- Stripe Checkout when `STRIPE_SECRET_KEY` is set; demo unlock otherwise
- Optional `OPENAI_API_KEY` to polish reading prose
- Charts, readings, credits, and plan stored in the browser (`nakshatra.v1`)

## Develop

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

## Build

```bash
npm run build
```

## Secrets (published app)

- `STRIPE_SECRET_KEY` — live payments
- `OPENAI_API_KEY` — optional LLM polish
