# SentinelDesk Testing Guide

Start MongoDB, the backend and frontend locally before manual end-to-end testing. The automated API tests do not need a database.

## Automated Checks

From `server`, run `npm test`. The suite covers `GET /api/health`, auth validation and access control, rejected browser origins, logout cookie clearing and unknown API routes. From `client`, run `npm run build` to verify the production bundle.

## Authentication Workflow

With MongoDB configured and the API/client running:

1. Register with a valid email and a password between 12 and 72 UTF-8 bytes.
2. Confirm registration signs you in and loads the protected overview.
3. Sign out; verify that navigating to the overview redirects to the login screen.
4. Sign in with the registered credentials and confirm incident screens load.
5. Try an incorrect password and confirm login fails without revealing whether the email is registered.
6. Add an investigation note and confirm the author in the note/activity history is the signed-in email, regardless of any client-provided analyst value.
7. Leave the session for over an hour or clear the session cookie; verify protected pages require signing in again.

Each registered user can see and modify the shared incident workspace. Use only disposable demo data.

## Vercel Deployment Smoke Checks

After both Vercel projects are deployed:

- Confirm `GET <API_URL>/api/health` returns `{"success":true,"status":"healthy"}`.
- Open the frontend and refresh `/guide`, `/incidents` and `/login`; each path should serve the React app instead of a Vercel 404.
- Register a demo user, confirm sign-in persists on refresh, and verify incident requests succeed.
- Confirm a disallowed browser origin cannot read or change API data.
- Check that API `CLIENT_URL`, frontend `VITE_API_URL`, `MONGODB_URI` and `JWT_SECRET` match the deployed services and that secrets exist only in provider settings.

## API Tests

1. `GET /api/health` (public)
2. `POST /api/auth/register` with valid email/password
3. `POST /api/auth/login` with valid and invalid credentials
4. `GET /api/auth/me` with and without a session cookie
5. `POST /api/auth/logout` and verify the cookie is cleared
6. `GET /api/incidents/dashboard` without a session returns `401`
7. `POST /api/incidents` with all required fields and a valid session.
8. `GET /api/incidents`
9. `GET /api/incidents/:id`
10. `PATCH /api/incidents/:id` with a severity change.
11. `PATCH /api/incidents/:id` with `status: Resolved`.
12. `POST /api/incidents/:id/notes`
13. `GET /api/incidents?search=DNS&severity=High&status=New&sort=newest`
14. `DELETE /api/incidents/:id`

## Invalid Request Tests

- Submit an incident without `title`, `description`, `affectedIp`, `category`, or `assignedAnalyst`.
- Submit an invalid IPv4 address.
- Submit invalid severity or status values.
- Use `not-an-object-id` in an incident route.
- Delete or retrieve an unknown valid ObjectId.

## Independent UI Verification

- Confirm dashboard statistics match the API response.
- Load demo incidents in both empty and non-empty workspaces. Confirm seven records and their creation activities appear, existing records remain unchanged, and repeating the action does not duplicate demo records. Confirm the button is hidden when filters are active.
- Open **How it works** and verify the workflow explanation, chart labels and sample-data note are clear at desktop and mobile widths.
- Confirm create and edit forms persist values.
- Confirm changing status and severity creates timeline entries.
- Confirm notes appear chronologically in both the detail view and MongoDB incident document.
- Confirm mobile navigation and tables remain usable.
