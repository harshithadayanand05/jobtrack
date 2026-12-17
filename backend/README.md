# JobTrack Backend

REST API for JobTrack, built with Express, MongoDB (Mongoose), JWT, and bcrypt.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. `npm run dev` (or `npm start`)

## Endpoints

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | /api/health | No | Health check |
| POST | /api/auth/register | No | Create account, returns JWT |
| POST | /api/auth/login | No | Log in, returns JWT |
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

Error responses have the shape `{ "success": false, "message": "...", "details": [...] }`.
