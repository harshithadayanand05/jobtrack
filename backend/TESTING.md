# Testing Documentation

## How to run the tests

```bash
cd backend
npm test
```

Tests use Jest and Supertest. Each test file starts its own in-memory MongoDB, so your Atlas data is never touched. The first run downloads a MongoDB binary (mongodb-memory-server), which needs internet access.

## Results summary

| Suite | Tests | Passed | Failed |
| --- | --- | --- | --- |
| Authentication (auth.test.js) | 10 | 10 | 0 |
| Application management and ownership (applications.test.js) | 14 | 14 | 0 |
| Interview management (interviews.test.js) | 7 | 7 | 0 |
| Dashboard statistics (dashboard.test.js) | 4 | 4 | 0 |
| Security, request handling, DB failure (security.test.js) | 16 | 16 | 0 |
| Rate limiting (rateLimit.test.js) | 1 | 1 | 0 |
| **Total** | **52** | **52** | **0** |

Last full run: `Test Suites: 6 passed, 6 total` and `Tests: 52 passed, 52 total`, on Windows using `npm test` in the `backend` folder. Full run time was about 40 seconds on the first run, including the MongoDB binary download.

## Test cases

Result column: Pass means the test ran and its assertions held.

### Authentication

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | Register a user | name, email, valid password | 201, token, user without password | As expected | Pass |
| 2 | Duplicate email | same email registered twice | 409, "already exists" | As expected | Pass |
| 3 | Weak password | password "short" | 400, details for password | As expected | Pass |
| 4 | Invalid email | "not-an-email" | 400, details for email | As expected | Pass |
| 5 | Login with correct credentials | valid email and password | 200, token | As expected | Pass |
| 6 | Wrong password vs unknown email | wrong password; unknown email | Both 401 with the same message | As expected | Pass |
| 7 | Current user with valid token | Bearer token | 200, user returned | As expected | Pass |
| 8 | Current user with no token | no Authorization header | 401 | As expected | Pass |
| 9 | Malformed token | Bearer "not-a-real-token" | 401, "invalid or expired" | As expected | Pass |
| 10 | Logout | POST /auth/logout | 200 | As expected | Pass |

### Application management and ownership

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 11 | Create application | company "Google" | 201, owner set to user | As expected | Pass |
| 12 | Read, update, delete | create, GET, PUT status and company, DELETE, GET | 200, 200, 200, 404 after delete | As expected | Pass |
| 13 | Missing company | no company field | 400, details for company | As expected | Pass |
| 14 | Unknown status | status "Ghosted" | 400 | As expected | Pass |
| 15 | Invalid application link | "not a url" | 400 | As expected | Pass |
| 16 | Malformed ID | GET /applications/12345 | 400, "Invalid ID format" | As expected | Pass |
| 17 | Search by company or role | q=intern, then q=amazon | 2 results, then 1 result | As expected | Pass |
| 18 | Regex characters in search | q=.* | 0 results (treated as plain text) | As expected | Pass |
| 19 | Filter by status | status=Offer | Only Offer applications | As expected | Pass |
| 20 | Sort by company | sort=company | Alpha before Zeta | As expected | Pass |
| 21 | Pagination | 3 records, limit=2 | Page 1: 2 items; page 2: 1 item; pages=2 | As expected | Pass |
| 22 | Cascade delete | delete application with an interview | Interview removed | As expected | Pass |
| 23 | Ownership: read, update, delete | intruder uses owner's application ID | 404 for all three; data unchanged | As expected | Pass |
| 24 | Ownership: list | two users, each with one application | Each sees only their own | As expected | Pass |

### Interview management

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 25 | Create interview | valid application, round, future date | 201, application populated, outcome Pending | As expected | Pass |
| 26 | Missing round name | no roundName | 400, details for roundName | As expected | Pass |
| 27 | Invalid date | scheduledAt "next tuesday-ish" | 400 | As expected | Pass |
| 28 | Attach to another user's application | intruder uses owner's application ID | 404 | As expected | Pass |
| 29 | Update outcome and feedback | outcome Passed, feedback text | 200, values saved | As expected | Pass |
| 30 | Filter by application | ?application=ID | Only that application's rounds | As expected | Pass |
| 31 | Delete interview | DELETE, then list | 200; list empty | As expected | Pass |

### Dashboard statistics

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 32 | New user | no data | All totals 0; 6 status entries; 6 months | As expected | Pass |
| 33 | Totals from database | 4 applications (Applied past deadline, Interview, Offer, Rejected) | total 4, inProgress 2, interviewInvitations 2, offers 1, rejected 1, overdue 1 | As expected | Pass |
| 34 | Upcoming deadlines and interviews | deadline in 5 days and 90 days; interview in 3 days | Only the 5-day deadline and the interview listed | As expected | Pass |
| 35 | Data isolation | two users, statistics for one | Only that user's records counted | As expected | Pass |

### Security, request handling and database failure

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 36 | No token: GET /auth/me | no header | 401 | As expected | Pass |
| 37 | No token: GET /applications | no header | 401 | As expected | Pass |
| 38 | No token: POST /applications | no header | 401 | As expected | Pass |
| 39 | No token: GET /interviews | no header | 401 | As expected | Pass |
| 40 | No token: GET /dashboard/stats | no header | 401 | As expected | Pass |
| 41 | No token: PUT /users/me | no header | 401 | As expected | Pass |
| 42 | Token signed with wrong secret | forged token | 401 | As expected | Pass |
| 43 | Token for deleted user | valid signature, unknown user ID | 401, "no longer exists" | As expected | Pass |
| 44 | Password hash not exposed | GET /auth/me | No "password" field in response | As expected | Pass |
| 45 | Wrong current password | currentPassword incorrect | 400, "Current password is incorrect" | As expected | Pass |
| 46 | Password change | change password, log in with old and new | Old login 401; new login 200 | As expected | Pass |
| 47 | Email already used by another user | change email to another user's email | 409 | As expected | Pass |
| 48 | Unknown route | GET /api/does-not-exist | 404, success false | As expected | Pass |
| 49 | Malformed JSON | broken JSON body | 400, "Malformed JSON body" | As expected | Pass |
| 50 | Health check | GET /api/health | 200, status ok | As expected | Pass |
| 51 | Database connection failure | MONGO_URI unset | connectDB rejects with "MONGO_URI is not set" | As expected | Pass |

### Rate limiting

| # | Test case | Input | Expected result | Actual result | Result |
| --- | --- | --- | --- | --- | --- |
| 52 | Login rate limit | limit set to 3; 3 wrong-password logins, then a 4th | 401, 401, 401, then 429 with the rate-limit message | As expected | Pass |

Manual check, in the browser on the login page with the backend running: the first 10 wrong-password attempts showed "Invalid email or password," and the 11th showed "Too many attempts. Please try again in 15 minutes."

## Not yet tested

- **Live Atlas connection:** the tests use an in-memory database. Your real database connection was tested manually when you ran the app.
- **Unreachable database server:** test 51 covers a missing connection string, not a server that can't be reached. Testing that would require a timeout setting in `config/db.js`.
- **Frontend:** no automated browser or component tests. The frontend was checked by a production build and by manual use. The build and the Dashboard retry flow were not yet recorded as results in this document.
- **Register rate limit:** the automated test covers login only. Register shares the same limiter, but no test checks it directly.
- **Behind a proxy:** the rate limiter counts by IP. It has not been tested on a hosted deployment, where `app.set('trust proxy', 1)` is needed.