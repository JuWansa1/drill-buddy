# Drill Buddy

**Snap a photo of your room → AI scans it for hazards → play a scored, personalized emergency drill → keep an offline emergency card built from your own practice.**

Live demo: **https://juwansa1.github.io/drill-buddy/**
App version (installable PWA): **https://juwansa1.github.io/drill-buddy/app.html**

Built for a 40-minute hackathon, end to end, with Qoder.

## Two versions

| File | What it is |
|---|---|
| `index.html` | Web prototype: a 390×844 phone frame on desktop with the live Agent workflow log beside it; fullscreen on mobile. Best for presenting the AI workflow. |
| `app.html` | App version: native-feel fullscreen layout, safe-area support, bottom tab bar, collapsible Agent log drawer, and a PWA manifest — add it to your home screen and it launches like a native app. Best for actual phone use. |

Both share the same engine, AI roles, rubric, demo data, and bilingual UI.

## Features

- **Emergency tab** — Earthquake: "Still shaking?" → fullscreen Drop-Cover-Hold-On instruction → your 3 steps right now. Wildfire: 5:00 evacuation countdown, pet roll call, prefilled SMS, fullscreen fire-crew info card, one-tap 911.
- **Drill tab** — Photo → ① Look (hazard scan on a 3×3 grid) → ② Director writes a 3-act drill from the rubric (EQ1–6 / WF1–10) and your weak rules → scored play (wrong −30, timeout −40, smoke thickens each act) → ③ Coach debrief. The 4-stage stepper and the primary action stay on screen — no scrolling to find them.
- **Memory** — missed rules are stored locally and prioritized in the next drill; the offline emergency card is saved on-device and works without a network.
- **Bilingual** — one-tap 中文 / English switch across every surface, including open overlays, presets, and logs. AI-generated content is auto-translated on switch.
- **Honest fallbacks** — no API key, timeout, or failure → built-in sample data or your offline card, clearly labeled. The drill itself runs entirely in the frontend with zero AI latency.
- **Agent workflow log** — every AI step is visible with its inputs, outputs, and raw JSON, per tab.

## Run locally

No build step, no backend. Both versions are thin HTML shells around one shared application script, `app.js`:

```bash
python3 -m http.server 8642
# open http://localhost:8642          (web prototype)
# open http://localhost:8642/app.html (app version)
```

Everything works without an API key (labeled sample data).

`app.html` is generated from `index.html` (app-shell CSS, PWA meta, install card) by `node tools/build-app.mjs`; all application logic, i18n and demo data live in `app.js`. The native bundle (`native/www/`) is generated from `app.html` by `native/sync-www.mjs`.

## Connect a real model (optional)

Edit `CONFIG` at the top of `app.js`:

```js
const CONFIG = {
  API_BASE: "https://api.anthropic.com/v1",
  API_KEY: "",   // your key — kept in page memory only, never sent anywhere else
  MODEL: "claude-sonnet-4-5",
  DEMO_MODE: false,
};
```

Any OpenAI-compatible `/chat/completions` endpoint works — change `API_BASE` and `MODEL`.
⚠️ Direct browser calls expose the key in the frontend. Local demos only; never deploy a public build with a key inside.

## Install as an app

Open `app.html` on your phone:
- **Android / Chrome**: tap the in-app "Install" card, or browser menu → Install app.
- **iOS / Safari**: Share → Add to Home Screen.

## Native Android app (APK)

A real native package lives in `native/` — a Capacitor shell around the same app, with:
- bundled Tailwind (fully offline UI), native splash screen, adaptive app icon, dark status/navigation bars, portrait lock
- native haptics on drill feedback (success / error), hardware back button mapped to in-app navigation (overlays → steps → home, then minimize)
- prebuilt debug APK attached to the [GitHub release](https://github.com/JuWansa1/drill-buddy/releases) — download and install on any Android phone (enable "install unknown apps")

Build it yourself (needs JDK 21 + Android SDK 35):

```bash
cd native
npm install
npm run android        # syncs www/ from ../app.html, then gradlew assembleDebug
# APK: native/android/app/build/outputs/apk/debug/app-debug.apk
```

iOS native: on a Mac with Xcode + CocoaPods, `npm i @capacitor/ios && npx cap add ios && npx cap open ios`. Until then, iPhone users get the same experience via the installable PWA above.

## Stack

Single-file vanilla JS + Tailwind CDN · canvas image compression · `response_format: json_object` · AbortController timeouts + retry · localStorage for profile, weak rules, history, and offline cards · PWA manifest.

## Hackathon story

40-minute timebox. Qoder handled the whole loop: PRD → four AI role designs (Look / Director / Coach / Commander) → implementation → browser-tested iteration. The Agent log panel shows each step's I/O live, so the AI workflow is part of the demo, not hidden behind it.