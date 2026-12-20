# SentinelDesk

SentinelDesk is a MERN security incident management application for security operations teams. It provides a shared workflow to report, prioritize, investigate and resolve incidents, with a dashboard for understanding the current workload.

**Live application:** https://sentineldesk-web.vercel.app
**Visual guide:** https://sentineldesk-web.vercel.app/guide
**Assessment report:** [PDF](docs/SentinelDesk_Assessment_Report.pdf) | [Markdown source](docs/ASSESSMENT_REPORT.md)
**Public repository:** https://github.com/digitalpardoxxoo/security-incident-management

## What you can do

- Review incident totals and charts grouped by severity and response status.
- Search the incident queue, filter by severity or status, and sort by report date.
- Create, edit, view and delete incident records.
- Track affected IPv4 addresses, categories, assigned analysts and investigation notes.
- Review a chronological activity timeline of incident changes.
- Use the **How it works** guide in the app for a visual walkthrough of the response lifecycle and dashboard charts.
- Create an account and sign in to use incident-management features.

## Application walkthrough

1. Open **How it works** to see what SentinelDesk does and the report → triage → investigate → resolve workflow.
2. Register with your email and a 12–72 UTF-8-byte password, or sign in to your existing account.
3. Visit **Overview** for live incident counts, severity/status charts and recently reported cases.
4. Open **Incidents** to search and filter the incident queue. Choose **Add 7 demo incidents** to append fictional examples without replacing any data; repeated requests add only samples that are missing.
5. Choose **Create incident**, fill out the required incident details and save.
6. Open a record to add investigation notes, edit severity/status, review the activity timeline, or delete it. Sign out from the sidebar when finished.

The guide page's chart values are illustrative. Charts on the Operations Overview use the connected database data.

## Architecture

```mermaid
flowchart LR
  Analyst[Registered analyst] --> UI[React + Vite client]
  UI -->|HttpOnly session cookie| Auth[Express auth endpoints]
  UI -->|REST / JSON| API[Express + Node.js API]
  Auth --> DB
  API -->|Mongoose| DB[(MongoDB)]
  UI --> Guide[Workflow guide and charts]
```

The frontend is in `client/`; the API, Mongoose models, controllers and routes are in `server/`. User accounts, incidents and activity are stored in MongoDB.

## Accounts and access

- Register and login with an email address and a password of 12–128 characters, limited to 72 UTF-8 bytes for bcrypt compatibility.
- Passwords are bcrypt-hashed. The API issues a one-hour JWT in an HttpOnly cookie; production cookies use Secure and SameSite=None for cross-origin frontend/API requests. Auth routes are rate limited, and browser request origins are restricted to the configured client origin.
- All registered accounts can access the same incident workspace. This demo does not provide per-user data isolation, organization membership, email verification, password reset, or roles. Anyone can register; use sample data only and do not store confidential incidents.
- The frontend and API are separate origins in the provided deployment. Set `CLIENT_URL` to the exact frontend origin, and keep `JWT_SECRET` private and at least 32 characters long.

## Technologies

- React 18, Vite, React Router, Axios, Tailwind CSS, Recharts and Lucide
- Node.js, Express.js and Mongoose
- MongoDB (local development or MongoDB Atlas)

## Run locally

Requirements: Node.js 18+ and MongoDB running locally, or a MongoDB Atlas connection string.

1. Install server dependencies and configure the database:

   ```powershell
   cd server
   npm install
   Copy-Item .env.example .env
   ```

   Set `MONGODB_URI` in `server/.env`. The example points to a local `sentineldesk` database.
   Replace the example `JWT_SECRET` with a random secret of at least 32 characters before running outside a local development environment.

2. In the server terminal, optionally seed demo incidents, then start the API:

   ```powershell
   npm run seed
   npm run dev
   ```

   The seed script clears existing incident and activity collections before inserting demo data. Only run it against an empty or disposable development database.

3. In a second terminal, install and start the frontend:

   ```powershell
   cd client
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```

4. Open `http://localhost:5173`. The API listens on `http://localhost:5000`; check `http://localhost:5000/api/health`.

## Deploy the full MERN application

GitHub hosts the source code, but it does not run the Express API or MongoDB. For Vercel, deploy two projects from the same GitHub repository:

1. Create an API project with **Root Directory** `server`. Vercel detects the exported Express app in `server/app.js` and runs it as a Node.js function.
2. Create a frontend project with **Root Directory** `client`. Vercel builds the Vite app; `client/vercel.json` sends client-side routes to `index.html`.
3. Configure the API project's environment variables:

   | Variable | Value |
   |---|---|
   | `MONGODB_URI` | Atlas connection URI for the SentinelDesk database |
   | `JWT_SECRET` | Private random secret of at least 32 characters |
   | `CLIENT_URL` | Exact Vercel frontend origin, e.g. `https://sentineldesk-web.vercel.app` |

4. Configure the frontend project's `VITE_API_URL` to the actual API URL plus `/api`, e.g. `https://sentineldesk-api.vercel.app/api`.
5. In MongoDB Atlas, create a database user limited to the SentinelDesk database. Vercel Hobby does not provide static outbound IPs; this setup requires Atlas Network Access to allow `0.0.0.0/0` (any IP). This increases network exposure, so use a strong unique database password and disposable demo data only.
6. Redeploy both projects after environment variables are set. Verify `<API_URL>/api/health`, then register a demo account and test the incident workflows.

Enter secrets directly in Vercel's Environment Variables UI. Never commit or share the completed MongoDB URI or JWT secret. Deployment requires your Vercel and Atlas accounts; this repository does not contain deployment credentials.

### Render alternative

The root `render.yaml` remains available for a Render Blueprint deployment. Configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and `VITE_API_URL` in Render's dashboard; the API service may require a payment method depending on your workspace.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account and start a session |
| POST | `/api/auth/login` | Sign in and start a session |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/auth/me` | Current signed-in user |
| GET | `/api/incidents/dashboard` | Dashboard aggregations and recent incidents |
| GET | `/api/incidents` | Incident list; supports `search`, `severity`, `status` and `sort` |
| POST | `/api/incidents/demo-data` | Add any missing fictional demo incidents without changing existing records |
| GET | `/api/incidents/:id` | Incident and activity timeline |
| POST | `/api/incidents` | Create incident |
| PATCH | `/api/incidents/:id` | Update incident |
| POST | `/api/incidents/:id/notes` | Add investigation note |
| DELETE | `/api/incidents/:id` | Delete incident and related activities |

## Tests

Run backend API tests without MongoDB:

```powershell
cd server
npm test
```

The automated checks cover the health response, authentication requirements, registration validation, rejected browser origins, logout cookie clearing, and unknown routes. For full registration/login and CRUD/database validation, follow [docs/TESTING.md](docs/TESTING.md) with a development MongoDB instance. Build the production client with `cd client; npm run build`.

## Known limitations

- All authenticated accounts share the same workspace; public registration is not suitable for confidential incident data.
- There is no email verification, password recovery, per-user tenant isolation, or role-based access control.
- The Vercel Hobby deployment setup requires broad Atlas network access because it has no static egress IP.
- Incident IP validation currently accepts IPv4 addresses only.
- Automated API tests do not exercise database-backed account registration/login or create/update/delete workflows; those require a running MongoDB instance.
- Hosting is not provisioned by this repository. A live link requires deployment through your Vercel and Atlas accounts.

## Code0 development experience

See [docs/CODE0_ACTIVITIES.md](docs/CODE0_ACTIVITIES.md) for specific Code0-assisted tasks, independent verification and outcomes.
