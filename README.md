# Her Voice (ድምጽዋ)

A multilingual, privacy-first platform where girls in rural Ethiopia can find verified support organizations, submit anonymous consent-based support requests, read and share moderated stories, and ask anonymous questions.

> **Setup Scaffold:** This repository contains the monorepo skeleton (`frontend/` + `backend/`), security/privacy baseline, database schemas, i18n, PWA configuration, Purple + Soft Lavender design system, and seed/test foundation.

---

## Prerequisites

- **Node.js** `>= 20` (tested on `v22.x`) and **npm** `>= 10`
- **MongoDB** — either:
  - **Local Docker + Docker Compose** (`docker-compose.yml` included for MongoDB + Mongo Express), **or**
  - A **MongoDB Atlas** cluster connection string (`MONGODB_URI`)

---

## Installation

From the repository root:

```bash
npm install
```

> **Windows PowerShell note:** If `npm` fails with an execution policy error on `npm.ps1`, use `npm.cmd install` (or run from Command Prompt / Git Bash).

---

## Environment Setup

Copy the example environment files and fill in your secrets/URIs:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Key `backend/.env` variables:

- `MONGODB_URI`: Local Docker URI (`mongodb://localhost:27017/her_voice`) or your MongoDB Atlas URI (`mongodb+srv://...`)
- `CORS_ORIGINS`: Comma-separated frontend origins (default `http://localhost:5173`)
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`: Strong random secrets (16+ characters)
- `CONTACT_ENCRYPTION_KEY`: 64-hex-character (32-byte) AES-256-GCM key for optional encrypted contact details
- `TOKEN_HASH_PEPPER`: Random secret pepper for reference code & removal token HMAC-SHA256 hashing

---

## Running Locally

### 1. Start MongoDB (if using local Docker)

```bash
docker compose up -d
```

- MongoDB: `localhost:27017`
- Mongo Express: `http://localhost:8081`

_(Skip this step if you configured `MONGODB_URI` to point to a MongoDB Atlas cluster.)_

### 2. Seed Sample Data

```bash
npm run seed
```

Seeds:

- 1 platform admin (`admin@hervoice.local` / `AdminPass123!`)
- 2 verified sample organizations (Bahir Dar & Adama)
- 1 organization admin (`orgadmin@tanacenter.example.org` / `OrgAdminPass123!`)
- 3 answered sample questions (`am`, `om`, `en`)

### 3. Run Frontend & Backend Together

```bash
npm run dev
```

- **Backend API:** `http://localhost:5000`
- **Frontend PWA:** `http://localhost:5173`

### 4. Verify Health & Frontend Loading

Check API health:

```bash
curl http://localhost:5000/api/health
```

Expected response shape:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "her-voice-api",
    "database": "connected",
    "timestamp": "..."
  },
  "error": null
}
```

Check client loading:

```bash
curl -I http://localhost:5173
```

Or open `http://localhost:5173` in a browser.

---

## Deploying on Vercel

The root `vercel.json` configures two services: `backend` (Express, rooted at
`backend/`) and `frontend` (Vite, rooted at `frontend/`). Requests to `/api` and
`/api/*` go to the backend; all other paths go to the frontend. The frontend
uses the same-origin `/api` path, so no service binding is needed.

Configure these environment variables for the backend in Vercel before
deploying: `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
`CONTACT_ENCRYPTION_KEY`, and `TOKEN_HASH_PEPPER`. Use production values, not
the development defaults. Set `CORS_ORIGINS` to the deployed site origin(s),
including any preview origins that need to make API requests. Run `vercel dev`
to develop the services together locally.

---

## Useful Root Scripts

| Command                | Purpose                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| `npm run dev`          | Runs `backend` (`tsx watch`) and `frontend` (`vite`) concurrently            |
| `npm run build`        | Type-checks and builds `backend` (`dist/`) and `frontend` (`dist/`)          |
| `npm run lint`         | Runs ESLint across all workspaces                                            |
| `npm run format:check` | Checks Prettier formatting                                                   |
| `npm test`             | Runs Vitest unit tests                                                       |
| `npm run seed`         | Seeds initial admin, verified organizations, org_admin, and sample questions |

---

## Folder Guide

```text
Dimsua/
├── frontend/                # React + Vite + TypeScript + Tailwind CSS v4 + PWA
│   ├── public/              # Discreet neutral SVG app icon
│   └── src/
│       ├── api/             # Axios instance + TanStack Query hooks
│       ├── components/      # Persistent safety banner (Quick Exit, language, theme)
│       ├── features/        # Feature-specific UI helpers (e.g. multi-step indicator)
│       ├── i18n/            # am.json (default), om.json, en.json + i18next setup
│       ├── layouts/         # MainLayout & DashboardLayout
│       ├── lib/             # ThemeProvider, Quick Exit, shared Zod schemas
│       ├── pages/           # Public & protected staff pages
│       ├── routes/          # ProtectedRoute role guard
│       └── index.css        # Purple (#6D28D9) + Soft Lavender (#A78BFA/#8B5CF6) tokens
├── backend/                 # Node.js + Express + Mongoose + TypeScript
│   └── src/
│       ├── __tests__/       # Vitest tests (reference code hashing + consent rules)
│       ├── config/          # Zod-validated env, MongoDB connector, redacted Pino logger
│       ├── controllers/     # Request handlers + Zod request schemas
│       ├── middleware/      # JWT auth, role/org guards, rate limits, sanitize, error handler
│       ├── models/          # User, Organization, SupportRequest, Story, Question, AuditLog
│       ├── routes/          # Express route definitions (/api/*)
│       ├── seed/            # Idempotent database seed script
│       ├── services/        # Business logic & consent/privacy enforcement
│       ├── utils/           # Crypto (HMAC, AES-256-GCM), JWT cookies, API response helpers
│       ├── app.ts           # Express app composition
│       └── server.ts        # Server bootstrap
├── .husky/                  # Pre-commit hook running lint-staged
├── docker-compose.yml       # Local MongoDB + Mongo Express
├── eslint.config.js         # Flat ESLint config for backend & frontend
└── package.json             # npm workspaces root scripts
```

---

## Git Branching & Commit Convention

### Branches

- `main`: Production-ready, protected branch
- `dev`: Integration branch for completed features
- `feature/<short-kebab-name>`: Feature work branched from `dev` (e.g., `feature/audio-recording`, `feature/geo-map-view`)
- `fix/<short-kebab-name>`: Bug fixes branched from `dev` (or `main` for hotfixes)

### Commit Style (Conventional Commits)

```text
<type>(<scope>): <short imperative summary>
```

Types: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `style`, `ci`.

Examples:

- `feat(requests): add audio upload validation`
- `fix(auth): clear refresh cookie on expired session`
- `test(requests): verify consentToShare referral guard`

> **Security Note for Teammates:** Never commit real `MONGODB_URI` credentials or `JWT_*` secrets into `README.md` or `.env.example`. Put them only in your local gitignored `backend/.env` file (copied from `backend/.env.example`).
