# Nakshatra — Vedic AI Astrology

Monetizable Vedic (sidereal) astrology web app:

- Free Moon / Lagna glimpse
- Paid Essential & Premium AI kundli readings (credits)
- Soma Pass monthly unlimited plan
- Stripe Checkout when `STRIPE_SECRET_KEY` is set; demo unlock otherwise
- Optional `OPENAI_API_KEY` to polish reading prose
- Postgres (Cursor apps) with local PGlite fallback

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
- `SESSION_SECRET` — guest cookie signing

`DATABASE_URL` is provided by Cursor when the app declares Postgres.
