# JobTrack

An internship and job application manager for students and fresh graduates. Track applications through each stage, manage deadlines, record interview rounds and feedback, and see your progress on a dashboard built from live MongoDB data.

## Tech stack

- **Frontend:** React, Vite, React Router, Tailwind CSS, Axios, Recharts, Lucide React
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt, express-validator
- **Database:** MongoDB

## Project structure

```
jobtrack/
├── backend/     REST API (config, models, controllers, routes, validators, middleware, utils)
└── frontend/    React SPA (components, layouts, pages, context, services, utils)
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

## Environment variables

Real secrets must never be committed. Only `.env.example` files belong in Git.

| Variable | Where | Purpose |
| --- | --- | --- |
| PORT | backend | API port (default 5000) |
| MONGO_URI | backend | MongoDB connection string |
| JWT_SECRET | backend | Long random string used to sign tokens |
| JWT_EXPIRES_IN | backend | Token lifetime (default 7d) |
| CLIENT_URL | backend | Allowed CORS origin, e.g. the frontend URL |
| VITE_API_URL | frontend | Backend base URL, e.g. https://api.example.com/api |

## Known limitations

- Logout is client-side only. A stolen token stays valid until it expires.
- The Calendar shows the 50 most recent applications with deadlines.
- Preferences in Settings are stored in the browser, not on the server.
- Deployment is not included in this version. Backend tests are in `backend/tests` (see `backend/TESTING.md`); the frontend has no automated tests.

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Applications
![Applications list](docs/screenshots/applications.png)

### Add application
![Add application form](docs/screenshots/add-application.png)

### Calendar
![Calendar with deadlines](docs/screenshots/calendar.png)

## Documentation

- `backend/README.md`: endpoint table and error format
- `CODE0_USAGE.md`: template for documenting Code0 use during development
