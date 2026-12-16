# Her Voice Admin Frontend

Admin web interface for the Her Voice platform. Provides organization verification, content moderation, safety report handling, and staff management.

## Run Steps

```bash
cd db-frontend
npm install
copy .env.example .env  # Windows CMD
# Edit .env if needed (default should work)
npm run dev  # Starts on http://localhost:5174
```

## Environment Variables

| Variable             | Description        | Default                     |
| -------------------- | ------------------ | --------------------------- |
| `VITE_ADMIN_API_URL` | Admin API base URL | `http://localhost:5001/api` |

## Scripts

- `npm run dev` - Start Vite dev server (port 5174)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier
- `npm run test` - Run Vitest tests

## Features

- **Dashboard**: Overview with stat cards, request metrics, and quick links
- **Organizations**: List, filter, verify, reject, suspend, and mark re-checked
- **Stories**: Moderation queue with approve/reject/redact/remove actions
- **Questions**: Answer questions, publish/unpublish answers
- **Materials**: Create, edit, and delete educational materials
- **Safety Reports**: View and resolve safety reports
- **Users**: Manage staff accounts (activate/deactivate/reset password)
- **Audit Logs**: Filterable audit trail of all admin actions
- **Metrics**: Verified orgs, request counts, response times, re-check rate

## Design

- Purple (#6D28D9) + Soft Lavender color scheme (same as public app)
- "Admin" label in header to distinguish from public platform
- Mobile-friendly, accessible (labels, focus states, keyboard navigation)
- Language switcher: Amharic (default), Afaan Oromoo, English

## Authentication

- Admin login only (role "admin")
- Org staff and volunteers are rejected
- Auto-logout on session failure
- Force password change screen when required
- Separate cookies: `hv_admin_access` / `hv_admin_refresh`

## Privacy

- Never displays or requests confidential support request content
- No reference codes, messages, audio, or contact details shown anywhere
- All data comes from admin API which enforces privacy at data layer

## Troubleshooting

| Issue                        | Solution                                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `'vite' is not recognized`   | Run `npm install` inside db-frontend directory                                                                 |
| `EADDRINUSE` error           | Port 5174 is in use. Stop the conflicting process                                                              |
| `API connection failed`      | Ensure admin backend is running on port 5001                                                                   |
| `PowerShell npm.ps1 blocked` | Use `npm.cmd` instead of `npm`, or run: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` |
| `CORS error`                 | Check ADMIN_CORS_ORIGINS in db-backend/.env includes http://localhost:5174                                     |
| `Login fails`                | Verify admin backend is running and credentials are correct                                                    |
| `Blank page after login`     | Check browser console for errors, verify API is responding                                                     |

## Admin Credentials

Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `db-backend/.env`, then run `npm run seed` from `db-backend` to create or update the admin account. The password must be at least 8 characters.

Use a unique, strong password outside local development; the seed password is reset whenever the seed command runs.
