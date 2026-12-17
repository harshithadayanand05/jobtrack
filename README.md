# JobTrack

An internship and job application manager for students and fresh graduates. Track applications through each stage, manage deadlines, record interview rounds and feedback, and see your progress on a dashboard built from live MongoDB data.

## Features

- **Accounts:** register, log in, log out, edit your profile, and change your password. Passwords are hashed with bcrypt, and protected pages require a JWT.
- **Applications:** add, edit, view, and delete applications with company, role, job type, location, salary, description, application link, applied date, deadline, and notes.
- **Status tracking:** move each application through Wishlist, Applied, Assessment, Interview, Offer, or Rejected.
- **Search and filters:** search by company or role, filter by status, sort by date, company, or deadline, and page through results.
- **Interviews:** record rounds with date, location, notes, feedback, and outcome, linked to an application.
- **Dashboard:** totals, status distribution, monthly activity, upcoming deadlines, overdue items, and upcoming interviews, all computed by MongoDB.
- **Calendar:** shows application deadlines and interview dates by month, with overdue deadlines highlighted.
- **Error handling:** validation messages, clear messages when the server can't be reached, a retry button on the dashboard, and login rate limiting.

## Tech stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, express-validator, express-rate-limit
- **Database:** MongoDB (MongoDB Atlas or local)
- **Testing:** Jest, Supertest, mongodb-memory-server

## Architecture

The project is split into two apps that talk over a REST API.

```
Browser (React SPA)  ──HTTP/JSON + Bearer token──>  Express API  ──Mongoose──>  MongoDB
```

**Backend** is organised in layers, so each file has one job:

- `routes/` maps URLs to middleware and controllers.
- `middleware/` handles JWT checks (`auth.js`), validation results (`validate.js`), rate limiting (`rateLimiter.js`), and centralised error responses (`errorHandler.js`).
- `validators/` holds the express-validator rules for each request.
- `controllers/` contains the request logic, always scoped to the signed-in user.
- `models/` defines the Mongoose schemas for `User`, `Application`, and `Interview`.
- `utils/` holds shared helpers such as `AppError`, `pickFields`, and token signing.

Every application and interview query includes the owner's ID, so users can only read or change their own records. A request for someone else's record returns 404.

**Frontend** is organised by role:

- `pages/` contains one component per screen.
- `components/` holds reusable pieces such as `ErrorState`, `ConfirmDialog`, and `StatusBadge`.
- `layouts/` provides the sidebar layout for signed-in pages.
- `context/AuthContext.jsx` stores the current user and session.
- `services/api.js` configures Axios, attaches the token to each request, and converts errors into messages.

## Project structure

```
jobtrack/
├── backend/     REST API
│   ├── config/        database connection
│   ├── controllers/   request handlers
│   ├── middleware/    auth, validation, errors, rate limiting
│   ├── models/        Mongoose schemas
│   ├── routes/        API routes
│   ├── tests/         Jest and Supertest tests
│   ├── utils/         shared helpers
│   └── validators/    request validation rules
├── frontend/    React SPA
│   └── src/
│       ├── components/
│       ├── context/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       └── utils/
├── docs/screenshots/
├── CODE0_USAGE.md
└── README.md
```

## Running locally

You need Node.js 18+ and a MongoDB instance (local or MongoDB Atlas).

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env     # then set MONGO_URI and JWT_SECRET
npm run dev              # API on http://localhost:5000
```

**2. Frontend** (in a second terminal)
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL points to the backend
npm run dev              # app on http://localhost:5173
```

Open http://localhost:5173, register an account, and start adding applications.

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Running the tests

```bash
cd backend
npm test
```

The tests use an in-memory MongoDB, so they never touch your real database. The first run downloads a MongoDB binary. The suite has 52 tests covering authentication, applications, interviews, the dashboard, ownership checks, and error handling. See `backend/TESTING.md` for the full list and results.

## Environment variables

Real secrets must never be committed. Only `.env.example` files belong in Git.

| Variable | Where | Purpose |
| --- | --- | --- |
| PORT | backend | API port (default 5000) |
| MONGO_URI | backend | MongoDB connection string |
| JWT_SECRET | backend | Long random string used to sign tokens |
| JWT_EXPIRES_IN | backend | Token lifetime (default 7d) |
| CLIENT_URL | backend | Allowed CORS origin, e.g. the frontend URL |
| AUTH_RATE_LIMIT_MAX | backend | Login and register attempts allowed per IP per window (default 10) |
| AUTH_RATE_LIMIT_WINDOW_MINUTES | backend | Length of the rate-limit window in minutes (default 15) |
| VITE_API_URL | frontend | Backend base URL, e.g. https://api.example.com/api |

## Known limitations

- Logout is client-side only. A stolen token stays valid until it expires.
- Rate-limit counts are stored in memory, so restarting the backend resets them. Login and register share one counter per IP. The error message always says 15 minutes, even if the window is changed.
- Behind a proxy or hosting platform, all users may appear to share one IP. The app will need `app.set('trust proxy', 1)` before it's deployed.
- The Calendar shows the 50 most recent applications with deadlines.
- Preferences in Settings are stored in the browser, not on the server.
- Deployment is not included in this version.
- The frontend has no automated tests. The frontend was checked with a production build and by manual testing.

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Applications
![Applications list](docs/screenshots/applications.png)

### Add application
![Add application form](docs/screenshots/add-application.png)

### Calendar
![Calendar with deadlines](docs/screenshots/calendar.png)

## AI development experience (Code0)

I used the Code0 VS Code extension throughout development. I treated its output as a draft: I read the code, checked it against the project, and tested the result before accepting it. Some of its output was wrong, and I rejected or corrected it. The full log, including rejected output, is in [CODE0_USAGE.md](CODE0_USAGE.md).

Specific tasks where I used Code0:

1. **Understanding the architecture.** I asked Code0 to trace a request from the React form to MongoDB. Its first answer put a helper in the wrong file and described the response incorrectly. I corrected it against the source and confirmed the request in Chrome DevTools (201 Created).
2. **Building a reusable component.** I asked for an `ErrorState` component with a retry button. Its Dashboard example had a bug that would crash the page on retry, so I rewrote that logic. I also improved the network error message after testing with the backend stopped.
3. **Adding API rate limiting.** Code0's first reply rewrote `package.json` and tests for a different project, so I rejected it. I resent the prompt with the real project structure and accepted the second version. All 52 tests pass, and the manual check returns "Too many attempts" on the 11th wrong-password attempt.

## Documentation

- `backend/README.md`: endpoint table and error format
- `backend/TESTING.md`: test cases and results
- `CODE0_USAGE.md`: Code0 activity log