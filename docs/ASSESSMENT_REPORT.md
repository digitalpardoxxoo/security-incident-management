# SentinelDesk - MERN Assessment Report

**Candidate:** Raghav Mahajan  
**Assessment:** Software Developer Intern practical task  
**Prepared:** December 20, 2026

## Project summary

SentinelDesk is a security incident management application for small security operations teams. It provides a shared workspace to report incidents, prioritize them by severity, investigate them, and track resolution.

The practical problem is that incident details and response progress can otherwise be spread across messages and spreadsheets. SentinelDesk centralizes the incident queue, ownership, investigation notes, activity history, and workload overview.

## Live links and repository

- **Public GitHub repository:** https://github.com/digitalpardoxxoo/security-incident-management
- **Live application:** https://sentineldesk-web.vercel.app
- **Visual workflow guide:** https://sentineldesk-web.vercel.app/guide
- **API health endpoint:** https://security-incident-management.vercel.app/api/health

The API health endpoint returns a healthy response. The application was exercised during deployment: account access succeeded and an incident appeared in the shared workspace. The demo-data button was added to the repository in commit `bbf7a46`; confirm that Vercel has deployed this commit before demonstrating that button.

## Main features and workflow

- Register and sign in with email and password.
- Review incident totals, recent cases, severity distribution, and response status charts.
- Search, filter, and sort the incident queue.
- Create, view, edit, and delete incident records.
- Assign analysts and track affected IPv4 addresses, categories, severity, and status.
- Add investigation notes and review the activity timeline.
- Use the visual guide to understand the incident-response workflow and dashboard.
- Add seven fictional demo incidents without deleting existing records; repeated requests add only missing examples.

**Typical workflow:** sign in -> review the dashboard -> create or open an incident -> triage severity and assignment -> add investigation notes -> update status -> resolve and review the activity history.

## Technology and architecture

- **Frontend:** React 18, Vite, React Router, Axios, Tailwind CSS, Recharts, and Lucide.
- **Backend:** Node.js and Express.js REST API.
- **Database:** MongoDB Atlas through Mongoose.
- **Authentication:** bcrypt password hashing and one-hour JWT sessions in HttpOnly cookies.

**Request flow:** Analyst -> React/Vite client -> credentialed JSON requests -> Express/Node API -> Mongoose -> MongoDB Atlas. The API serves authentication, dashboard, incident, and activity operations. The frontend and API are deployed as separate Vercel projects.

The code is organized into `client/` for the React application and `server/` for the Express app, API routes, controllers, models, middleware, and tests.

## Validation, errors, and code quality

- Registration validates email and password length; bcrypt-compatible password input is capped at 72 UTF-8 bytes.
- Incident models validate required fields, severity/status enums, string limits, and IPv4 addresses.
- Incident endpoints require an authenticated session. Browser origins are restricted to the configured frontend origin.
- API errors use JSON responses with appropriate status codes; the client displays server-provided error messages where available.
- The database connection is reused by serverless API requests.
- Environment secrets are configured in the hosting provider, not committed to the repository.

## Testing and verification

- **Backend:** `npm test` from `server` passes all 10 automated tests. Coverage includes health, unauthenticated access, registration validation, rejected origins, logout, unknown routes, and demo-data behavior.
- **Frontend:** `npm run build` from `client` completes successfully. Vite reports an advisory that the main JavaScript chunk exceeds 500 kB.
- **Live smoke checks:** the public API health route responded successfully; the application was used to sign in and create an incident. Database-backed CRUD is not fully covered by automated tests and should be rechecked against a disposable test database before evaluation.
- **Demo incidents:** the API uses fixed, documentation-only IP addresses and inserts only missing records. The legacy `npm run seed` script deletes incident/activity collections and must only be used with a disposable development database.

## Code0 development activities

1. **Understanding and planning:** Code0 helped inspect the existing React, Express, and Mongoose structure and identify useful assessment improvements. I independently checked the routes, models, and package scripts. This established the application workflow and implementation boundaries.
2. **API testing:** Code0 helped separate the Express app from local server startup and build database-independent API tests. I ran `npm test`; the current suite passes 10 tests. This made authentication, validation, and error responses repeatable to verify.
3. **Visual workflow guide:** Code0 helped create a responsive explanation of the incident lifecycle and dashboard charts. I independently checked the guide against actual routes and chart behavior and ran the client production build. The guide is available at `/guide`.
4. **Authentication and deployment debugging:** Code0 helped wire registration/login, protected incident APIs, session cookies, and Vercel configuration. I verified the relevant API tests and production build; during deployment I checked the health endpoint and confirmed incident access in the live application.
5. **Demo data workflow:** Code0 helped add a button and protected API endpoint for seven fictional incidents. I verified that existing incidents are preserved, repeated loads do not duplicate fixed demo records, the endpoint requires authentication, and tests/build pass. Confirm the latest Vercel deployment before demonstrating this update.

## Known limitations

- All registered accounts share one workspace; there is no tenant isolation, roles, email verification, or password reset. Use fictional data only.
- The Vercel Hobby setup uses broad Atlas network access because the deployment has no static outbound IP. Use a least-privilege database user and strong unique credentials.
- Automated API tests do not exercise complete MongoDB-backed registration and CRUD workflows.
- The frontend bundle-size advisory remains; the production build still succeeds.
- The local seed script clears incident and activity collections. It is documented for disposable development databases only.

## Local setup

Requirements: Node.js 18+ and MongoDB running locally or an Atlas connection string.

1. In `server/`, install dependencies, copy `.env.example` to `.env`, and set `MONGODB_URI` and a private `JWT_SECRET`.
2. Start the API with `npm run dev` from `server/`.
3. In `client/`, install dependencies, copy `.env.example` to `.env`, set `VITE_API_URL` to the API URL plus `/api`, and run `npm run dev`.
4. Open `http://localhost:5173`.

For hosted deployment instructions and the API route list, see the repository README.
