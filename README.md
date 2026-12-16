<div align="center">

<img src="public/icon.svg" alt="SAHAARA logo" width="96" height="96" />

# SAHAARA · سہارا

**Every voice deserves to be heard.**

A bilingual (English & Urdu), offline-first assistive communication app for people who find speaking difficult.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline--first-1B7F79)
![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)

</div>

---

## Contents

- [About](#about)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Shared UI kit](#shared-ui-kit)
- [Architecture](#architecture)
- [The five rules](#the-five-rules)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## About

SAHAARA (Urdu for *support*) is an **AAC (Augmentative and Alternative Communication)** app. People who are
non-speaking or minimally speaking — for example autistic children, people after a stroke, or anyone in a moment
where speech is hard — tap picture cards to build a sentence, and the app speaks it aloud in **English or Urdu**.

- **Web first:** an installable Progressive Web App that works with **no account and no internet**.
- **App later:** the same code will be wrapped as an Android app with Capacitor ([docs/WEB_TO_APP.md](docs/WEB_TO_APP.md)).
- **Free to run:** Vercel hosting + Neon Postgres, both on free tiers.

> SAHAARA is a communication aid, not a medical or diagnostic product.

## Features

| | Feature | Status |
| --- | --- | --- |
| 🌐 | **Landing page (`/`)** – bilingual SaaS overview, live voice demo, use cases, modalities & FAQ | ✅ Ready |
| 📊 | **Workspace dashboard (`/dashboard`)** – left-sidebar navigation, speech activity chart, routine radial gauge, saved/recent log & quick profile switcher | ✅ Ready |
| 💬 | **Talk board (`/board`)** – categorised picture cards, card search, saved phrases & sentence builder with Urdu word order | ✅ Ready |
| 🔊 | **Speech** – speaks cards and sentences in English or Urdu, adjustable speed | ✅ Ready |
| 🆘 | **Emergency (`/emergency`)** – one-tap large emergency phrases + high-contrast bystander readout | ✅ Ready |
| 😊 | **Feelings (`/feelings`)** – emotion sentences + sensory comfort requests | ✅ Ready |
| 🎙️ | **Voice commands (`/voice`)** – hands-free mic commands + tap-to-test command chips in English and Urdu | ✅ Ready |
| 🖼️ | **My cards (`/my-cards`)** – make your own cards with photos; they appear on the Talk board | ✅ Ready (on device) |
| 📅 | **Daily routine (`/routine`)** – picture schedule: tap to hear, tick when done, edit and reorder | ✅ Ready (on device) |
| 🧑‍🤝‍🧑 | **Caregiver area (`/caregiver`)** – communicator profiles, export / delete data, account status | ✅ Ready (on device) |
| ♿ | **Accessibility (`/settings`)** – right-to-left Urdu, text size, high contrast, 48 px targets, screen-reader labels | ✅ Ready |
| 🔐 | **Accounts & API (`/login`, `/api/*`)** – 1-click demo login + local dummy accounts + Neon Postgres APIs (`auth`, `profiles`, `cards`, `boards`, `sentences`) | ✅ Ready (connect Neon to sync) |
| 🤟 | **Pakistani Sign Language (`/sign`)** – on-device camera preview + starter PSL cards (ML recognition in v1.5) | 🗓️ Planned (v1.5) |

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite 6, Tailwind CSS 4, React Router 7, Zustand |
| Offline / PWA | `vite-plugin-pwa` (Workbox) |
| Fonts | Atkinson Hyperlegible (readability), Noto Naskh Arabic (Urdu) |
| Backend | Vercel serverless functions (`/api`) |
| Database | Neon (serverless Postgres) |
| Auth | `jose` (JWT) + `bcryptjs` |
| Tests | Vitest |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- npm (comes with Node)

### 1. Run in guest mode (no database needed)

```bash
git clone <your-repo-url> sahaara
cd sahaara
npm install
npm run dev
```

Open **http://localhost:5173** for the landing page, **http://localhost:5173/dashboard** for the left-sidebar workspace, or **http://localhost:5173/login** for 1-click Demo Caregiver / Speech Therapist sign-in. Everything works offline with no database required.

### 2. Run with the database (optional)

1. Create a free project at [neon.tech](https://neon.tech) and copy the connection string.
2. Copy the example env file and fill it in:
   ```bash
   cp .env.example .env.local
   ```
   | Variable | Description |
   | --- | --- |
   | `DATABASE_URL` | Neon Postgres connection string |
   | `JWT_SECRET` | Long random string, e.g. `openssl rand -hex 32` |
3. Create the tables: `npm run db:migrate`
4. Start the site **and** the `/api` functions: `npm run dev:full` (asks you to log in to Vercel the first time).

### 3. Deploy

Import the GitHub repo in [Vercel](https://vercel.com), add `DATABASE_URL` and `JWT_SECRET` under
*Project → Settings → Environment Variables*, and deploy. `vercel.json` already routes all non-API paths to the app.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app at http://localhost:5173 (guest mode) |
| `npm run dev:full` | Start the app and the `/api` functions with `vercel dev` |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run unit tests (Vitest) |
| `npm run typecheck` | Type-check the app and the API |
| `npm run db:migrate` | Create the database tables in Neon |

## Project structure

```
sahaara/
├── api/                  Vercel serverless functions (auth, profiles, custom cards) → Neon
│   └── _lib/             shared DB + auth helpers
├── db/schema.sql         database tables
├── docs/                 team assignments, web-to-app guide, symbols, content guide
├── public/               icons and (later) recorded card audio
├── scripts/              migration + GitHub issue helpers
└── src/
    ├── adapters/         the ONLY place that touches browser / phone features
    ├── components/       app-level UI (AppShell, CardButton, SentenceBar)
    │   └── ui/           shared UI kit (Button, PageHeader, Panel, fields…)
    ├── data/             starter cards, emergency phrases, default routine
    ├── i18n/             interface text in English and Urdu
    ├── lib/              API client, speech helpers
    ├── logic/            pure TypeScript (sentence building, voice commands, lists) + tests
    ├── screens/          one file per page (each has an OWNER comment)
    └── store/            app state (settings, sentence, custom cards, profiles, routine)
```

## Shared UI kit

All screens are built from `src/components/ui`, so the app keeps one look, 48 px touch targets, visible labels
and right-to-left support everywhere.

```tsx
import { Button, LinkButton, PageHeader, Panel, Section, TextField } from "@/components/ui";

<PageHeader icon="🖼️" title={t("myCards")} subtitle={t("myCardsIntro")} actions={<Button icon="➕">{t("newCard")}</Button>} />
```

| Component | Use it for |
| --- | --- |
| `Button`, `LinkButton` | Actions and navigation. Variants: `primary`, `speak`, `danger`, `secondary`, `ghost`; sizes `sm` `md` `lg` |
| `PageHeader` | Title, icon, subtitle and actions at the top of a screen |
| `Section` | A titled block (heading is linked for screen readers) |
| `Panel` | White rounded surface; `as="form"` with `onSubmit` for forms |
| `Tile` | Large navigation tile with icon and description |
| `EmptyState` | Friendly message for empty lists |
| `Notice` | Status messages: `info`, `warning`, `error`, `success` |
| `Badge` | Small label such as "Active" |
| `TextField`, `SelectField`, `RangeField`, `CheckboxField`, `Segmented` | Labelled form controls |
| `ConfirmButton` | Two-step "Are you sure?" button for deleting (no browser pop-ups) |

## Architecture

```mermaid
flowchart LR
  UI["Screens + shared UI"] --> Store["Zustand stores"]
  UI --> Logic["Pure logic (src/logic)"]
  UI --> Adapters["Adapters: speech, mic, camera, photos, storage, files"]
  Store --> Adapters
  UI --> Client["API client (src/lib/api.ts)"]
  Client --> API["Vercel functions (/api)"]
  API --> DB[("Neon Postgres")]
```

Screens never call browser APIs directly — they go through `src/adapters`. To build the mobile app, only the adapters
get native (Capacitor) versions; screens, logic, translations, API and database stay the same.

## The five rules

1. Screens never call `speechSynthesis`, `navigator.mediaDevices` or `localStorage` directly: use `src/adapters`.
2. Every API query that reads or writes user data filters by the signed-in user's id (Neon has no automatic row security).
3. Guest mode must always work with no account and no internet.
4. Every button has a text label (screen readers) and is at least 48 px. Test in Urdu (right-to-left) too.
5. Never upload camera video or microphone audio to our server.

## Roadmap

- **v1.0** – cards + Urdu + voice commands + offline + accounts and sync
- **v1.1** – recorded Urdu & English voices for all cards, open symbol library instead of emoji, favourites and saved sentences
- **v1.5** – Pakistani Sign Language recognition (MediaPipe + TensorFlow.js, on device), Android app via Capacitor

See [docs/TEAM_ASSIGNMENTS.md](docs/TEAM_ASSIGNMENTS.md) for who builds what.

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

1. Branch from `main`: `feature/<area>-<short-name>`
2. Run `npm test` and `npm run typecheck` before pushing
3. Open a pull request and fill in the checklist — CI must pass

Urdu wording should be reviewed by a native speaker ([docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md)).

## License

[GPL-3.0-or-later](https://www.gnu.org/licenses/gpl-3.0.html). Add the full licence text on GitHub:
*Add file → Create new file → name it `LICENSE` → choose the GPLv3 template.*
