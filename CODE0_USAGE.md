## Activity 1: Understanding the project architecture

- **Task performed:** Traced the request flow for adding an application, from the React form through Axios, Express, the controller, and Mongoose to MongoDB.

- **Prompt given to Code0:** "Explain how a request flows from the React page through Axios, the Express route, the controller, and Mongoose to MongoDB. Then trace one feature, such as adding an application."

- **Code0 assistance received:** Code0 described the flow from `ApplicationForm.jsx` through `api.post`, the `protect` middleware, validation, `createApplication`, and `Application.create`. It also stated that the response is the created application object.

- **Changes implemented:** No code changes. I corrected three points in Code0's explanation after reading the source:
  1. `pickFields` is defined in `backend/utils/pickFields.js` and imported into `applicationController.js`. It is not defined in the controller.
  2. The response body is `{ application }`, not the bare application object. The form reads `res.data.application._id`.
  3. `protect` also loads the user from MongoDB into `req.user`, and returns 401 if the user no longer exists.
  I also added two steps Code0 left out: the Axios request interceptor that attaches the Bearer token, and the `express.json()` and CORS handling in `app.js`.

- **What I independently verified:**
  - In Chrome DevTools (Network tab, Fetch/XHR filter), the request URL was `http://localhost:5000/api/applications`, the method was `POST`, and the status was `201 Created`. The remote address was `[::1]:5000`.
  - The initiator was `ApplicationForm.jsx`, which matches the flow Code0 described.
  - I confirmed the file locations of `pickFields` and the `{ application }` response by reading `backend/controllers/applicationController.js` and `backend/utils/pickFields.js`.
  - The Payload tab showed `company: "Google"` and `jobTitle: "SDE"`, matching what I entered, plus the other form fields.
  - The Response tab began with `{"application":{` and included `_id` (`6b238c0bd04cad32070a9722`) and `owner`.
  - Empty Description and Notes fields were saved as `null`, which matches the `pickFields` behavior that converts empty strings to `null`. Dates were stored as UTC midnight (`2026-12-19T00:00:00.000Z`).

- **Final outcome:** The request flow matches the code after the three corrections above. The application was saved to MongoDB and appears in the applications list and on its details page.

---

## Activity 2: Developing React components

- **Task performed:** Created a reusable `ErrorState` component for showing an error with an optional "Try again" button, and used it on the Dashboard page in place of a plain error `<div>`.

- **Prompt given to Code0:** "I'm building a React frontend with Vite, Tailwind CSS v3, and Lucide React icons. The project already has a card style (`.card`) and button classes (`btn-primary`, `btn-secondary`). Do not add any new dependencies. Create a reusable component at `src/components/ErrorState.jsx` with these props: `title` (default "Could not load data"), `message` (default "Something went wrong. Please try again."), and `onRetry` (optional; shows a "Try again" button when provided). Match the layout of `EmptyState.jsx` with an `AlertTriangle` icon. Render `message` as plain text. If `onRetry` returns a promise, disable the button and show "Retrying..." until it settles. Do not render the button when `onRetry` is not provided. Export as the default export. Return the complete file, then a short usage example for the Dashboard page. Do not change any other files."

- **Code0 assistance received:**
  - Code0's first reply was a read-only plan to inspect `ConfirmDialog` and `EmptyState`, not the `ErrorState` component I asked for. I rejected it and resent the prompt.
  - The second reply created `ErrorState.jsx` (40 lines). It met every requirement, including the `finally` block that re-enables the button.
  - Code0's Dashboard example had a bug. Its `retry` function cleared the error before the request, so the page rendered with `stats` still `null` and crashed while the request was running. I did not use that code.

- **Changes implemented:**
  1. Accepted `frontend/src/components/ErrorState.jsx` as generated.
  2. Replaced Code0's Dashboard example with a `loadStats` function that sets `loading` and clears the error in one place, and is used both on page load and by the retry button. The error branch now renders `<ErrorState>` with `onRetry={loadStats}`.
  3. Moved the `ErrorState` import to sit with the other component imports.
  4. Changed `getErrorMessage` in `frontend/src/services/api.js`. The original returned "Something went wrong" whenever the server was unreachable. The new version returns "Cannot reach the server. Check that the backend is running." when there is no response, and keeps the server's own message otherwise. I made this change after testing the login page with the backend stopped.
  5. Known limitation I accepted: during a retry, the Dashboard shows the spinner in place of the error state, so the "Retrying..." label is not visible on this page. It appears only on the button when the error state is shown.

- **What I independently verified:**
  - **Wrong password** on the login page with the backend running: the page showed "Invalid email or password," which is the server's own message.
  - **Backend stopped** on the Add application form: the page showed "Cannot reach the server. Check that the backend is running." and kept the form values I had entered.
  - **Backend stopped** on the login page: the page showed "Cannot reach the server. Check that the backend is running."

- **Final outcome:** `ErrorState` is in place and used on the Dashboard. The error messages were improved after testing. The wrong-password and server-down paths have been verified.

---

## Activity 3: Creating and improving Express REST APIs

- **Task performed:** Added brute-force protection to the login and register endpoints, limiting each IP to 10 requests per 15 minutes, with a configurable limit and an automatic skip in the test environment.

- **Prompt given to Code0:** The first prompt asked for rate limiting on `/api/auth/login` and `/api/auth/register`, with environment variables for the limit and window, a skip in test mode, and a new test in `tests/security.test.js`. The second prompt, sent after the first reply was rejected, described the actual project structure and asked for minimal changes: a new `authRateLimiter` export, two route lines changed, and a separate `tests/rateLimit.test.js`.

- **Code0 assistance received:**
  - **First reply, rejected.** Code0 rewrote `package.json` for a different project (wrong entry point, scripts, and dependencies, and Jest and Supertest removed). It replaced `tests/security.test.js` with a single test, and it imported `validate` as a named export and used validator names that don't exist in this project. Its test also expected 200 for failed logins, but the API returns 401. Adding the test to `security.test.js` would have used up the 3-request limit for the other tests. I did not apply any of it.
  - **Second reply, accepted in substance.** Code0 produced a limiter that is a pass-through when `NODE_ENV` is `test`, reads both environment variables at load time, and returns the required 429 body. It produced a route file and a separate test file that match the project's real names.

- **Changes implemented:**
  1. Installed `express-rate-limit@^7`.
  2. Created `backend/middleware/rateLimiter.js` with the code from the second reply.
  3. Replaced `backend/routes/authRoutes.js` with the version from the second reply, adding `authRateLimiter` to `/register` and `/login` only.
  4. Created `backend/tests/rateLimit.test.js`, which sets the limit to 3 before loading the app and checks for 401, 401, 401, then 429.
  5. Left `tests/security.test.js` and the other existing test files unchanged.
  6. Code0 did not save any of the files on its own. I had to create them myself after confirming they were missing with `Test-Path`.

- **What I independently verified:**
  - `npm test` reported `Test Suites: 6 passed, 6 total` and `Tests: 52 passed, 52 total`. This is the original 51 tests plus the new rate-limit test.
  - In the browser, after restarting the backend, the first 10 wrong-password attempts on the login page showed "Invalid email or password," and the 11th showed "Too many attempts. Please try again in 15 minutes."
  - Known limitations I accepted: the counter is in memory, so restarting the backend resets it. The limit is shared by login and register for each IP. The message always says 15 minutes, even if the window setting changes. Behind a proxy, all users may share one IP, so `app.set('trust proxy', 1)` will be needed at deployment.

- **Final outcome:** Login and register are rate-limited, the existing 51 tests still pass, and the new test passes. Activity 3 is complete.