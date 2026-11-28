# Nakshatra — Vedic AI Astrology (iPhone / Android app)

Native Expo (React Native) app for sidereal kundli casting, AI-style readings, and credit-based monetization.

## Features

- Free Moon / Lagna glimpse
- Essential & Premium AI kundli readings (credits)
- Soma Pass + credit packs (demo in-app unlock)
- On-device storage via AsyncStorage (no website / no server DB)

## Run on your iPhone

1. Install **Expo Go** from the App Store.
2. On this machine:

```bash
cd nakshatra
npm install --legacy-peer-deps
npx expo start
```

3. Scan the QR code with your iPhone camera / Expo Go.

## Store builds

```bash
npx eas-cli build --platform ios
```

Requires an Apple Developer account. Replace demo unlocks with StoreKit / RevenueCat for real charges.

## Project layout

- `app/` — Expo Router screens (Home, Chart, Buy, Reading)
- `src/lib/vedic/` — sidereal chart + reading engine
- `src/lib/storage.ts` — AsyncStorage wallet & history
