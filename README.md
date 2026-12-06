<div align="center">

<img src="public/icon.svg" width="88" height="88" alt="Hiraya Logo" />

# Hiraya

**One Sealed Daily Quote & Time-Capsule Letters — Morning Sky-Blue PWA & Native Android App**

[![version](https://img.shields.io/badge/version-v1.1.0-38bdf8?style=flat-square&labelColor=1e293b)](package.json)
[![react](https://img.shields.io/badge/react-19-0ea5e9?style=flat-square&logo=react&logoColor=white&labelColor=1e293b)](package.json)
[![vite](https://img.shields.io/badge/vite-6.4-f59e0b?style=flat-square&logo=vite&logoColor=white&labelColor=1e293b)](vite.config.ts)
[![android](https://img.shields.io/badge/Android-APK%20(Capacitor%207)-3ddc84?style=flat-square&logo=android&logoColor=white&labelColor=1e293b)](https://hiraya-app-xi.vercel.app/downloads/hiraya-android.apk)
[![ai](https://img.shields.io/badge/Gemini-3.5%20Flash--Lite-22c55e?style=flat-square&logo=googlegemini&logoColor=white&labelColor=1e293b)](src/server/geminiQuote.ts)
[![backend](https://img.shields.io/badge/Supabase-Auth%20%2B%20Sync-10b981?style=flat-square&logo=supabase&logoColor=white&labelColor=1e293b)](supabase/schema.sql)
<br />
[![platform](https://img.shields.io/badge/platform-Android%20APK%20%7C%20iOS%2015%2B%20PWA%20%7C%20Web-60a5fa?style=flat-square&labelColor=1e293b)](public/manifest.json)
[![license](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square&labelColor=1e293b)](LICENSE)
[![security](https://img.shields.io/badge/HTTPS-HSTS%20Enforced-1d4ed8?style=flat-square&labelColor=1e293b)](vercel.json)

[Live Web App](https://hiraya-app-xi.vercel.app) · [Download Android APK](https://hiraya-app-xi.vercel.app/downloads/hiraya-android.apk) · [Quick Start](#quick-start) · [Features](#features) · [Android App (.apk)](#android-app-apk--capacitor-build) · [Security](#security--api-protection) · [Supabase & Push](#supabase-google-sign-in--push-setup)

</div>

---

**Hiraya** (*from "hiraya manawari" — may your heart's wishes come true*) is a calm, bilingual (**English & Tagalog**) daily surprise quote and time-capsule letter app designed with **Morning Sky-Blue Glassmorphism** and **Soft Neumorphism**, available both as a Progressive Web App (**iOS 15.8+ / desktop / mobile web**) and as a **1:1 native Android APK**. Instead of endless feeds, you receive **one sealed envelope** at your chosen morning hour—press and hold to break the wax seal, reflect, save it to your Keepsake jar, or seal a letter to your future self.

<div align="center">

| Daily Ritual | Bilingual Gemini AI | Full-Page Live Sky & Share | Web + Native Android |
| :---: | :---: | :---: | :---: |
| **1 Sealed Note / Day** | **EN + TL** | **Day, Night & Weather** | **PWA + Android APK** |
| Press-and-hold wax seal · Miss it, lose it · 1-in-20 Golden Notes | Heart-touching & work-motivating few-shot Gemini + 65 fallback quotes | Full-bleed blurred sky (`Clear`, `Cloud`, `Rain`, `Storm`, `Night`) + matching 9:16 PNG story cards | Signed `Hiraya.apk` direct download · iOS 15+ PWA · Offline & custom 404 |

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

Open `http://localhost:5173/` on desktop, or open `https://hiraya-app-xi.vercel.app` directly on **iPhone** (`Share → Add to Home Screen`) or **Android** (`Install APK` banner or **Settings → Download APK**).

---

## Features

- **Press-and-Hold Wax Seal Ritual:** Layered stationery envelope with a 3D top flap, scalloped wax medallion, and gentle iOS/Android touch handling.
- **Bilingual Daily Surprise (`English`, `Tagalog`, or `Both`):** Powered server-side by **Gemini 3.5 Flash-Lite** trained with poignant bittersweet and daily work-motivation few-shot examples, with automatic fallback to a 65-quote curated library.
- **Full-Page Live Weather & Nighttime Sky (`Today` screen):** Real-time weather via Open-Meteo (`Clear`, `Cloudy`, `Rain`, `Storm`, `Snow`) softly blurred behind edge-to-edge glass from top status bar to bottom navigation—automatically shifting to a deep indigo starry night sky with crescent moon after sunset.
- **Real-Time Weather & Night Story Cards:** Exporting or sharing a 9:16 PNG card captures your live daytime, rain, storm, snow, or starry night sky, with iOS Share Sheet / long-press Photos save and native Android Share Sheet export.
- **Miss It, Lose It Calendar + Keepsake Jar:** Missed past days close quietly with zero guilt; opened notes and rare **Golden Notes** stay in your Keepsake jar and sync with Supabase.
- **Letters to Future Me:** Seal personal letters for 30 days, 6 months, 1 year, or a custom date—locked until that morning arrives.
- **Custom Unlock Time (`HH:MM`):** Type or pick any daily unlock time (default `6:00 AM`; changes apply starting tomorrow, synced across devices).
- **iOS 15+ Safari & Offline Polish:** Eliminates Safari 15 CSS `oklch()` / `roundRect()` incompatibilities, avoids iOS service-worker redirect errors, includes first-visit **Splash Screen**, **Offline banner**, **Glass Skeleton loaders**, and a **Custom 404 page**.

---

## Android App (`.apk`) & Capacitor Build

Hiraya ships a signed native Android build (`app.hiraya.daily`, **3.59 MB**) generated via **Capacitor 7** with native bridges in [nativeBridge.ts](src/lib/nativeBridge.ts):

- **Install on Android directly:** Download [`Hiraya.apk`](https://hiraya-app-xi.vercel.app/downloads/hiraya-android.apk) directly from the site banner or **Settings → Download Android App (.apk)**.
- **Native integrations included inside the APK:**
  - **Daily Morning Reminders:** `@capacitor/local-notifications` scheduled daily at your custom `unlockTime` (`allowWhileIdle: true`).
  - **Native PNG Share Sheet:** `@capacitor/filesystem` + `@capacitor/share` for saving/sharing 9:16 cards straight to Stories or Photos.
  - **Google Sign-In Deep Link:** `@capacitor/browser` + `@capacitor/app` handling `hiraya://auth-callback`.
  - **Live Status Bar Sync:** `@capacitor/status-bar` adapting between sky-blue day (`#8fc9fa`) and indigo night (`#081228`).

To sync web edits into the Android project:

```bash
npm run android:sync
```

Then build a release APK inside `android/`:

```powershell
.\gradlew.bat assembleRelease
```

---

## Security & API Protection

- **Zero Secrets in the Browser:** `GEMINI_API_KEY`, `VAPID_PRIVATE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `CRON_SECRET` are strictly server-only (`api/` & Vite dev middleware) and never bundled into `dist/`.
- **Force HTTPS & Security Headers:** Public production traffic automatically upgrades `http://` to `https://`, backed by `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy` in [vercel.json](vercel.json).
- **Row-Level Security (RLS):** Every user's profile, daily unlocks, and future letters are protected by Postgres RLS policies in [schema.sql](supabase/schema.sql).

---

## Supabase, Google Sign-In & Push Setup

1. Create a project at [supabase.com](https://supabase.com) and run [schema.sql](supabase/schema.sql) in the **SQL Editor**.
2. Add `VITE_SUPABASE_URL` (`https://<project-ref>.supabase.co`) and `VITE_SUPABASE_ANON_KEY` to `.env` (plus `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey)).
3. Under **Supabase → Authentication → URL Configuration**, set:
   - **Site URL:** `https://hiraya-app-xi.vercel.app`
   - **Redirect URLs:**
     - `https://hiraya-app-xi.vercel.app/**`
     - `hiraya://auth-callback` *(for Google Sign-In inside the Android APK)*
4. Generate Web Push VAPID keys once with `npx web-push generate-vapid-keys --json` and set `VITE_VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`.
5. On iPhone (**iOS 16.4+**), open in Safari → **Share → Add to Home Screen**, launch from your Home Screen icon, and tap **Settings → Morning Reminder → Enable**.

---

## Deploy to Vercel (HTTPS)

1. Push this repository to GitHub (`.env` and Android signing keystores are excluded by [.gitignore](.gitignore)).
2. Import the repository on [vercel.com](https://vercel.com) (Vite preset).
3. Add your environment variables in **Vercel → Project Settings → Environment Variables** (checked for **Production**):
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.5-flash-lite`
   - `VITE_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
   - `CRON_SECRET`
4. Deploy—Vercel serves Hiraya over HTTPS, hosts `/downloads/hiraya-android.apk`, and triggers daily Web Push reminders via `/api/send-reminders`.
