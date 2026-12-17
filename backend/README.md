# JobTrack Backend

REST API for JobTrack, built with Express, MongoDB (Mongoose), JWT, bcryptjs, express-validator, and express-rate-limit.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. `npm run dev` (or `npm start`)
4. `npm test` runs the test suite against an in-memory MongoDB. It does not touch your real database.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| PORT | API port | 5000 |
| MONGO_URI | MongoDB connection string | (required) |
| JWT_SECRET | Secret used to sign tokens | (required) |
| JWT_EXPIRES_IN | Token lifetime | 7d |
| CLIENT_URL | Allowed CORS origin | http://localhost:5173 |
| AUTH_RATE_LIMIT_MAX | Login and register attempts per IP per window | 10 |
| AUTH_RATE_LIMIT_WINDOW_MINUTES | Length of the rate-limit window, in minutes | 15 |

## Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | /api/health | No | Health check |
| POST | /api/auth/register | No | Create account, returns JWT. Rate limited. |
| POST | /api/auth/login | No | Log in, returns JWT. Rate limited. |
| POST | /api/auth/logout | No | Client discards token |
| GET | /api/auth/me | Yes | Current user |
| PUT | /api/users/me | Yes | Update name or email |
| PUT | /api/users/me/password | Yes | Change password |
| GET | /api/applications | Yes | List, with q, status, sort, page, limit |
| POST | /api/applications | Yes | Create application |
| GET | /api/applications/:id | Yes | Application details |
| PUT | /api/applications/:id | Yes | Update application |
| DELETE | /api/applications/:id | Yes | Delete application and its interviews |
| GET | /api/interviews | Yes | List, optional ?application=ID |
| POST | /api/interviews | Yes | Create interview round |
| GET | /api/interviews/:id | Yes | Interview details |
| PUT | /api/interviews/:id | Yes | Update interview |
| DELETE | /api/interviews/:id | Yes | Delete interview |
| GET | /api/dashboard/stats | Yes | All dashboard figures from MongoDB |

Send the token as `Authorization: Bearer <token>`.

## Responses and errors

Error responses use one shape: `{ "success": false, "message": "...", "details": [...] }`. The `details` array appears only for validation errors and lists each invalid field.

| Status | Meaning |
| --- | --- |
| 400 | Validation failed, malformed JSON, or invalid ID format |
| 401 | Missing, invalid, or expired token, or wrong login credentials |
| 404 | Record not found, including records owned by another user |
| 409 | Duplicate email |
| 429 | Too many login or register attempts. Try again after the window ends. |
| 500 | Unexpected server error. Details are logged on the server, not sent to the client. |

## Rate limiting

Login and register share one limit per IP address. The default is 10 attempts per 15 minutes. Once the limit is reached, further attempts return 429 with the message "Too many attempts. Please try again in 15 minutes."

The counter is stored in memory, so restarting the server resets it. When the server is behind a proxy or hosting platform, set `app.set('trust proxy', 1)` in `app.js` so limits apply per user rather than per proxy.

## Testing

Tests use Jest and Supertest, and they run against an in-memory MongoDB started by `tests/setup.js`. The suite has 52 tests across five areas:

- `auth.test.js`: registration, login, duplicate emails, and token checks
- `applications.test.js`: CRUD, validation, search, filters, sorting, pagination, and ownership
- `interviews.test.js`: creation, validation, ownership, updates, and deletion
- `dashboard.test.js`: totals, status counts, overdue and upcoming items, and per-user isolation
- `security.test.js`: unauthorized access, password handling, and request errors
- `rateLimit.test.js`: the login rate limit returns 429 after the configured number of attempts

Full test cases and results are in `TESTING.md`.