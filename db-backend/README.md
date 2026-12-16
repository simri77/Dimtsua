# Her Voice Admin Backend

Admin API for the Her Voice platform. Provides organization verification, content moderation, safety report handling, and staff management.

## Run Steps

```bash
cd db-backend
npm install
copy .env.example .env  # Windows CMD
# Edit .env with your values
npm run seed  # First time only
npm run dev   # Starts on http://localhost:5001/api
```

## MongoDB Setup

This app requires MongoDB running locally. Install MongoDB from https://www.mongodb.com/try/download/community and start the MongoDB service. The default connection string `mongodb://localhost:27017/her_voice` should work.

## Environment Variables

| Variable                   | Description                                          | Default                               |
| -------------------------- | ---------------------------------------------------- | ------------------------------------- |
| `PORT`                     | Server port                                          | `5001`                                |
| `MONGODB_URI`              | MongoDB connection string                            | `mongodb://localhost:27017/her_voice` |
| `ADMIN_CORS_ORIGINS`       | Allowed frontend origins                             | `http://localhost:5174`               |
| `ADMIN_JWT_ACCESS_SECRET`  | JWT access token secret (min 16 chars)               | -                                     |
| `ADMIN_JWT_REFRESH_SECRET` | JWT refresh token secret (min 16 chars)              | -                                     |
| `ORG_RECHECK_DAYS`         | Days between org re-checks                           | `90`                                  |
| `TOKEN_HASH_PEPPER`        | Pepper for token hashing (must match public backend) | -                                     |
| `NODE_ENV`                 | Environment                                          | `development`                         |
| `LOG_LEVEL`                | Pino log level                                       | `info`                                |

## Scripts

- `npm run dev` - Start development server with tsx watch
- `npm run build` - Compile TypeScript
- `npm run start` - Run compiled server
- `npm run seed` - Create the initial admin user from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`
- `npm run test` - Run Vitest tests
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier

## What Admin Can and Cannot See

**Can see:**

- Organization details (including verification documents)
- Story content for moderation
- Question text and answers
- Safety report descriptions
- Staff user accounts (org_admin, volunteer)
- Audit logs of all admin actions
- Aggregated statistics (counts, averages, response times)

**Cannot see:**

- Support request message content (enforced at data layer with `select: false`)
- Support request audio URLs
- Support request contact details (encrypted)
- Support request reference codes
- Story removal tokens
- User password hashes
- IP addresses or tracking identifiers

## API Endpoints

### Auth

- `POST /api/auth/login` - Admin login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current admin
- `POST /api/auth/change-password` - Change password

### Health

- `GET /api/health` - Service health check

### Stats

- `GET /api/stats` - Dashboard statistics

### Organizations

- `GET /api/organizations` - List organizations (filters: status, search, overdue)
- `GET /api/organizations/:id` - Get organization details
- `PATCH /api/organizations/:id/verify` - Verify organization
- `PATCH /api/organizations/:id/reject` - Reject organization
- `PATCH /api/organizations/:id/suspend` - Suspend organization
- `PATCH /api/organizations/:id/unsuspend` - Unsuspend organization
- `PATCH /api/organizations/:id/recheck` - Mark as re-checked

### Stories

- `GET /api/stories` - List stories (filters: status, purpose, language)
- `GET /api/stories/:id` - Get story details
- `PATCH /api/stories/:id/approve` - Approve story
- `PATCH /api/stories/:id/reject` - Reject story
- `PATCH /api/stories/:id/remove` - Remove story
- `PATCH /api/stories/:id/redact` - Redact story content
- `GET /api/stories/removal-requests` - List removal requests
- `PATCH /api/stories/:id/process-removal` - Process removal request

### Questions

- `GET /api/questions` - List questions (filters: status, published)
- `PATCH /api/questions/:id/answer` - Answer question
- `PATCH /api/questions/:id/publish` - Publish answer
- `PATCH /api/questions/:id/unpublish` - Unpublish answer

### Materials

- `GET /api/materials` - List materials (filters: language, category, status)
- `POST /api/materials` - Create material
- `GET /api/materials/:id` - Get material details
- `PATCH /api/materials/:id` - Update material
- `DELETE /api/materials/:id` - Delete material

### Safety Reports

- `GET /api/safety-reports` - List safety reports (filters: status, type, targetType)
- `GET /api/safety-reports/:id` - Get safety report details
- `PATCH /api/safety-reports/:id` - Update safety report (status, note)

### Users

- `GET /api/users` - List staff users (filters: organization, role, active)
- `PATCH /api/users/:id/activate` - Activate user
- `PATCH /api/users/:id/deactivate` - Deactivate user
- `POST /api/users/:id/reset-password` - Reset user password

### Audit Logs

- `GET /api/audit-logs` - List audit logs (filters: actor, action, entity, date range)

## Troubleshooting

| Issue                          | Solution                                                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `'tsx' is not recognized`      | Run `npm install` inside db-backend directory                                                                  |
| `EADDRINUSE` error             | Port 5001 is in use. Change PORT in .env or stop the conflicting process                                       |
| `MongoDB connection refused`   | Ensure MongoDB is running locally and MONGODB_URI is correct                                                   |
| `PowerShell npm.ps1 blocked`   | Use `npm.cmd` instead of `npm`, or run: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` |
| `Invalid environment variable` | Compare your .env against .env.example and fix the fields shown in the error                                   |
| `Admin login fails`            | Verify admin user exists (run seed if needed) and password is correct                                          |
| Tests fail                     | Ensure MongoDB is running and test database is configured                                                      |

## Security Notes

- Admin tokens use separate secrets from public platform (`ADMIN_JWT_*`)
- Cookies are httpOnly and secure in production
- CORS allows only the admin frontend origin
- All admin routes require authentication with role "admin"
- Public platform tokens are rejected by admin API
- Support request sensitive fields are excluded from queries by default
