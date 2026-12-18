# Her Voice (ድምጽዋ)

A multilingual, privacy-first platform where girls in rural Ethiopia can find verified support organizations, submit anonymous consent-based support requests, read and share moderated stories, and ask anonymous questions.

The public application lives in `frontend-redesign/` and uses the API in `backend/`. A separate staff administration app is provided in `db-frontend/` with its API in `db-backend/`.

---

## Prerequisites

- **Node.js** `>= 20` (tested on `v22.x`) and **npm** `>= 10`
- **MongoDB** — either:
  - **Local Docker + Docker Compose** (`docker-compose.yml` included for MongoDB + Mongo Express), **or**
  - A **MongoDB Atlas** cluster connection string (`MONGODB_URI`)

---

## Installation

From the repository root to install dependencies for the public and admin applications:

```bash
npm run install:all
```

You can also install each app independently in its own directory.

> **Windows PowerShell note:** If `npm` fails with an execution policy error on `npm.ps1`, use `npm.cmd` (or run from Command Prompt / Git Bash).

---

## Environment Setup

Copy the relevant examples and set private values locally:

```bash
cp backend/.env.example backend/.env
cp frontend-redesign/.env.example frontend-redesign/.env
cp db-backend/.env.example db-backend/.env
cp db-frontend/.env.example db-frontend/.env
```

Key `backend/.env` variables:

- `MONGODB_URI`: Local Docker URI (`mongodb://localhost:27017/her_voice`) or your MongoDB Atlas URI (`mongodb+srv://...`)
- `CORS_ORIGINS`: Comma-separated frontend origins (default `http://localhost:5173`)
- `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`: Strong random secrets (16+ characters)
- `CONTACT_ENCRYPTION_KEY`: 64-hex-character (32-byte) AES-256-GCM key for optional encrypted contact details
- `TOKEN_HASH_PEPPER`: Random secret pepper for reference code & removal token HMAC-SHA256 hashing
- `SEED_ADMIN_*` / `SEED_ORG_ADMIN_*`: Unique credentials required only by `npm run seed`; no default passwords are used.

The public frontend uses `VITE_API_BASE_URL` for a deployed API origin. For local development, set `VITE_API_PROXY_TARGET` to the backend origin; the default example targets the local backend.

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

- 1 platform admin using `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`
- 2 verified sample organizations (Bahir Dar & Adama)
- 1 organization admin using `SEED_ORG_ADMIN_EMAIL` and `SEED_ORG_ADMIN_PASSWORD`
- 3 answered sample questions (`am`, `om`, `en`)

Seed credentials are required in `backend/.env`; there are no default passwords. Existing accounts are not reset when the seed command is rerun.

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

## Run Backend and Frontend Separately

Start MongoDB first (`docker compose up -d`) or configure a reachable `MONGODB_URI` in `backend/.env`. After installing dependencies and creating the relevant `.env` files, run these from the repository root in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

The public API runs at `http://localhost:5000`; the public frontend runs at `http://localhost:5173`. The frontend's Vite proxy forwards `/api` requests to `VITE_API_PROXY_TARGET`.

The staff administration application is separate. Configure `db-backend/.env` and `db-frontend/.env`, then run:

```bash
npm run dev:admin
```

---

## Troubleshooting

| Issue                              | Fix                                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `'tsx' is not recognized`          | Run `npm install` inside `backend/`, then retry.                                                                      |
| `EADDRINUSE`                       | Port is already in use; close the other process or change `PORT` in `backend/.env`.                                   |
| MongoDB connection refused         | MongoDB is not running or `MONGODB_URI` is incorrect. Start Docker (`docker compose up -d`) or verify your Atlas URI. |
| Frontend API requests fail locally | Confirm the public backend is running and `VITE_API_PROXY_TARGET` points to it.                                       |
| PowerShell `npm.ps1` blocked       | Use `npm.cmd` instead of `npm`, or run commands in Command Prompt / Git Bash.                                         |

---

## Useful Root Scripts

| Command                | Purpose                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| `npm run install:all`  | Installs dependencies for all four applications                              |
| `npm run dev`          | Runs the public `backend/` and `frontend-redesign/`                          |
| `npm run dev:admin`    | Runs the admin `db-backend/` and `db-frontend/`                              |
| `npm run dev:backend`  | Runs only the backend dev server                                             |
| `npm run dev:frontend` | Runs only the frontend dev server                                            |
| `npm run build`        | Builds the public backend and frontend                                       |
| `npm run build:admin`  | Builds the admin backend and frontend                                        |
| `npm run lint`         | Runs backend lint and public frontend type-check                             |
| `npm run format:check` | Checks Prettier formatting                                                   |
| `npm test`             | Runs backend tests                                                           |
| `npm run seed`         | Seeds initial admin, verified organizations, org_admin, and sample questions |

---

## Folder Guide

```text
Dimsua/
├── frontend-redesign/       # Public React + Vite + TypeScript application
├── backend/                 # Public Node.js + Express + Mongoose + TypeScript API
├── db-frontend/             # Staff administration React application
├── db-backend/              # Staff administration API
├── .husky/                  # Pre-commit hook running lint-staged
├── docker-compose.yml       # Local MongoDB + Mongo Express
└── package.json             # Root scripts for the four applications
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


