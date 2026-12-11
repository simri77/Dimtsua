# Her Voice (ድምጽዋ) — Public User-Facing Frontend

Her Voice (**ድምጽዋ**) is a multilingual, privacy-first web platform prototype designed to help girls and women in rural Ethiopia explore verified gender-based violence (GBV) support information, ask questions anonymously, request help with explicit consent, and follow up safely.

> **Scope Note:** This repository contains only the public user-facing frontend prototype with fictional demonstration data (`src/data/*`). No administrator dashboard, organization dashboard, or backend server is included.

---

## Features Implemented

- **Multilingual Foundation (`src/i18n/translations.ts`)**: Supports English, Amharic (`አማርኛ`), and Afaan Oromo (`Afaan Oromoo`), plus an **Other languages** option explaining upcoming regional language releases. Safety-critical passages retain verified English references where native translations are pending review.
- **Safety & Privacy Controls**:
  - **Quick Exit** button visible on every page—clears temporary session state and immediately switches to a neutral Regional Weather & Seasonal Almanac screen (`/safe-exit`), while honestly disclosing that browser history and network logs are not erased.
  - **No Account Required** and **No Mandatory Name/Phone**.
  - **Search Without Location Sharing** enabled by default in Find Help.
- **Find Help Directory (`/find-help`, `/find-help/:id`)**: Filter fictional demonstration organizations by town/area, service type, and language, with both List and non-tracking schematic Map views.
- **Guided 6-Step Support Request (`/need-help`)**:
  1. Choose support type (`Counseling`, `Legal help`, `Healthcare`, `Safety support`, `Information only`).
  2. Optional situation description + optional browser voice-note recording interface.
  3. Optional contact preferences & safe contact times.
  4. Plain-language privacy explanation.
  5. Explicit non-preselected **Agree / Decline** consent review listing exact shared fields.
  6. Confirmation displaying Reference Code, Unique User ID, Username, copy buttons, and credential-saving warning.
- **Private Follow-Up Tracker (`/follow-up`)**: Requires **both** Reference Code and Unique User ID. Supports all 7 status states (`Submitted`, `Awaiting consent`, `Referred`, `Under review`, `Responded`, `Closed`, `Withdrawn`), viewing replies, adding notes, and withdrawing a request.
- **Ask a Question (`/ask-question`)**: Anonymous question submission with generated lookup code and general educational guidance materials (explicitly not medical/legal/psychological advice).
- **Share a Story & Community Stories (`/share-story`, `/stories`)**: Story submission with moderation notice and a dedicated redirect to `/need-help` when "Request help" is chosen, plus fictional demonstration stories.
- **Audio Guidance & Informational Pages**: Playable audio guidance bars (`src/components/AudioGuide.tsx`) and dedicated pages for **About**, **Privacy & Safety**, **How It Works**, **Help & FAQ**, and **Emergency Information**.

---

## Installation & Running Locally

### Prerequisites

- Node.js 18+ and npm

### Setup

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:3000`.

### Build & Type Check

```bash
npm run lint
npm run build
```

---

## Replacing Demo Data With a REST API

All demonstration datasets are isolated under `src/data/` and accessed via `src/context/AppStateContext.tsx`:

- `src/data/organizations.ts` → Replace with `GET /api/organizations`
- `src/data/stories.ts` → Replace with `GET /api/stories` and `POST /api/stories`
- `src/data/trackingDemo.ts` → Replace with `POST /api/requests`, `POST /api/requests/lookup`, and `POST /api/questions`
- `src/data/guidanceAndFaq.ts` → Replace with CMS / verified educational content endpoints
