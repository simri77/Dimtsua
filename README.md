# Her Voice (ድምጽዋ)

A multilingual, privacy-first platform where girls in rural Ethiopia can find verified support organizations, submit anonymous consent-based support requests, read and share moderated stories, and ask anonymous questions.

> **Setup Scaffold:** This repository contains the public frontend (`frontend-redesign/`) and API backend (`backend/`), security/privacy baseline, database schemas, i18n, and seed/test foundation.

---

## Prerequisites

- **Node.js** `>= 20` (tested on `v22.x`) and **npm** `>= 10`
- **MongoDB** — either:
  - **Local Docker + Docker Compose** (`docker-compose.yml` included for MongoDB + Mongo Express), **or**
  - A **MongoDB Atlas** cluster connection string (`MONGODB_URI`)

---

## Installation

From the repository root (`Dimsua/`) to install dependencies for both apps:

```bash
npm run install:all
```

Or install directly inside `backend/` and `frontend-redesign/` (each app is self-contained).

> **Windows PowerShell note:** If `npm` fails with an execution policy error on `npm.ps1`, use `npm.cmd` (or run from Command Prompt / Git Bash).

---

## Environment Setup

Copy the backend example environment file and fill in your secrets/URIs:

```bash
cp backend/.env.example backend/.env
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

The root `vercel.json` configures `backend/` as the Express API and
`frontend-redesign/` as the Vite frontend. Requests to `/api` and `/api/*` go
to the backend; all other paths go to the frontend. The frontend uses the
same-origin `/api` path.

Configure `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
`CONTACT_ENCRYPTION_KEY`, and `TOKEN_HASH_PEPPER` for the backend in Vercel.
Use production values, not development defaults. Set `CORS_ORIGINS` to the
deployed frontend origin(s). Run `vercel dev` to develop both services locally.

## Run Backend and Frontend Separately

Start MongoDB first, or configure a MongoDB Atlas URI in `backend/.env`.
Install dependencies in each application directory, then run `npm run dev` in
separate terminals. The backend runs at `http://localhost:5000`; the frontend
runs at `http://localhost:5173`.

For the backend, copy `backend/.env.example` to `backend/.env`, set the database,
JWT, encryption, token-pepper, and CORS values, then run `npm run seed` if
sample data is needed. The API health check is
`http://localhost:5000/api/health`.

## Troubleshooting

| Issue                        | Fix                                                           |
| ---------------------------- | ------------------------------------------------------------- |
| `'tsx' is not recognized`    | Install dependencies in `backend/`, then retry.               |
| `EADDRINUSE`                 | Change the affected service's port or stop the other process. |
| MongoDB connection refused   | Start MongoDB or verify `MONGODB_URI` in `backend/.env`.      |
| PowerShell `npm.ps1` blocked | Use `npm.cmd` or run commands in Command Prompt / Git Bash.   |

---

## Useful Root Scripts

| Command                | Purpose                                                          |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run install:all`  | Installs dependencies inside `backend/` and `frontend-redesign/` |
| `npm run dev`          | Runs the backend and frontend concurrently                       |
| `npm run dev:backend`  | Runs only the backend dev server                                 |
| `npm run dev:frontend` | Runs only the frontend dev server                                |
| `npm run build`        | Builds the backend and frontend                                  |
| `npm run lint`         | Runs the backend and frontend checks                             |
| `npm run format:check` | Checks Prettier formatting                                       |
| `npm test`             | Runs the backend tests                                           |
| `npm run seed`         | Seeds sample backend data                                        |

---

## Folder Guide

```text
Dimsua/
├── frontend-redesign/       # React + Vite + TypeScript public user frontend
│   └── src/
│       ├── components/      # Shared page and accessibility components
│       ├── context/         # Frontend application state
│       ├── data/            # Current demonstration data
│       ├── i18n/            # English, Amharic, and Afaan Oromoo translations
│       └── pages/           # Public support and information pages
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
└── package.json             # Root scripts for the two applications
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
