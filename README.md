<div align="center">

<img src="public/icon.svg" width="88" height="88" alt="Hiraya Logo" />

# Hiraya

**One Sealed Daily Quote & Time-Capsule Letters — Morning Sky-Blue PWA**

[![version](https://img.shields.io/badge/version-v1.0.0-38bdf8?style=flat-square&labelColor=1e293b)](package.json)
[![react](https://img.shields.io/badge/react-19-0ea5e9?style=flat-square&logo=react&logoColor=white&labelColor=1e293b)](package.json)
[![vite](https://img.shields.io/badge/vite-6.4-f59e0b?style=flat-square&logo=vite&logoColor=white&labelColor=1e293b)](vite.config.ts)
[![ai](https://img.shields.io/badge/Gemini-3.5%20Flash--Lite-22c55e?style=flat-square&logo=googlegemini&logoColor=white&labelColor=1e293b)](src/server/geminiQuote.ts)
[![backend](https://img.shields.io/badge/Supabase-Auth%20%2B%20Sync-10b981?style=flat-square&logo=supabase&logoColor=white&labelColor=1e293b)](supabase/schema.sql)
<br />
[![platform](https://img.shields.io/badge/platform-iOS%20PWA%20%7C%20Android%20%7C%20Web-60a5fa?style=flat-square&labelColor=1e293b)](public/manifest.json)
[![license](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square&labelColor=1e293b)](LICENSE)
[![security](https://img.shields.io/badge/HTTPS-HSTS%20Enforced-1d4ed8?style=flat-square&labelColor=1e293b)](vercel.json)

[Quick Start](#quick-start) · [Features](#features) · [Security](#security--api-protection) · [Supabase & iOS Push](#supabase--ios-web-push-setup) · [Deployment](#deploy-to-vercel-https) · [License](LICENSE)

</div>

---

**Hiraya** (*from "hiraya manawari" — may your heart's wishes come true*) is a calm, bilingual (**English & Tagalog**) daily surprise quote and time-capsule letter Progressive Web App designed with **Morning Sky-Blue Glassmorphism** and **Soft Neumorphism**. Instead of endless feeds, you receive **one sealed envelope** at your chosen morning hour—press and hold to break the wax seal, reflect, save it to your Keepsake jar, or seal a letter to your future self.

<div align="center">

| Daily Ritual | Bilingual AI | Time Capsule | PWA & Security |
| :---: | :---: | :---: | :---: |
| **1 Sealed Note / Day** | **EN + TL** | **Future Letters** | **iOS Push + HTTPS** |
| Press-and-hold wax seal · Miss it, lose it · 1-in-20 Golden Notes | Gemini `3.5-flash-lite` + 65 curated fallback quotes | Lock for 30 days, 6 months, 1 year, or custom date | Offline banner · Custom 404 · Zero client secret keys |

</div>

<p align="center">
  <img src="docs/hiraya-preview.png" alt="Hiraya — Sealed Envelope & Morning Reveal Preview" width="100%" />
</p>

## Quick Start

**Requirements:** Node.js `>= 20` and npm.

```bash
git clone https://github.com/miccyyxxmhrga01/hiraya-app.git
cd hiraya-app
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173/` on desktop, or open the printed LAN IP in **Safari on iPhone** (`Share → Add to Home Screen`).

---

## Features

- **Press-and-Hold Wax Seal Ritual:** Layered stationery envelope with a 3D top flap and scalloped wax medallion.
- **Bilingual Daily Surprise (`English`, `Tagalog`, or `Both`):** Powered server-side by **Gemini 3.5 Flash-Lite** with automatic fallback to a 65-quote curated library.
- **Softly Blurred Live Weather Sky (`Today` only):** Real-time weather via Open-Meteo (`Clear`, `Cloudy`, `Rain`, `Storm`, `Snow`) softly veiled behind frosted glass.
- **Miss It, Lose It Calendar + Keepsake Jar:** Missed past days close quietly with zero guilt; opened notes and rare **Golden Notes** stay in your Keepsake jar with 9:16 PNG story card exports.
- **Letters to Future Me:** Seal personal letters for 30 days, 6 months, 1 year, or a custom date—locked until that morning arrives.
- **Custom Unlock Time (`HH:MM`):** Type or pick any daily unlock time (default `6:00 AM`; changes apply starting tomorrow, verified with Supabase server time).
- **Production Polish:** First-visit **Splash Screen**, **Offline / No-Internet banner**, **Glass Skeleton loaders**, **Code-split lazy tabs**, and a **Custom 404 page**.

---

## Security & API Protection

- **Zero Secrets in the Browser:** `GEMINI_API_KEY`, `VAPID_PRIVATE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `CRON_SECRET` are strictly server-only (`api/` & Vite dev middleware) and never bundled into `dist/`.
- **Force HTTPS & Security Headers:** Public production traffic automatically upgrades `http://` to `https://`, backed by `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` in [vercel.json](vercel.json).
- **Row-Level Security (RLS):** Every user's profile, daily unlocks, and future letters are protected by Postgres RLS policies in [schema.sql](supabase/schema.sql).

---

## Supabase & iOS Web Push Setup

1. Create a free project at [supabase.com](https://supabase.com) and run [schema.sql](supabase/schema.sql) in the **SQL Editor**.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` (plus `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey)).
3. Generate Web Push VAPID keys once with `npx web-push generate-vapid-keys --json` and set `VITE_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`.
4. On iPhone (**iOS 16.4+**), deploy over **HTTPS**, open in Safari → **Share → Add to Home Screen**, open from your Home Screen icon, and tap **Settings → Morning Reminder → Enable**.

---

## Deploy to Vercel (HTTPS)

1. Push this repository to GitHub (`.env` is excluded by [.gitignore](.gitignore)).
2. Import the repository on [vercel.com](https://vercel.com) (Vite preset).
3. Add your environment variables in **Vercel → Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
   - `CRON_SECRET`
4. Deploy—Vercel serves Hiraya over HTTPS with automatic daily reminder scheduling via `/api/send-reminders`.
