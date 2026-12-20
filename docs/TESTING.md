# SentinelDesk Testing Guide

Start MongoDB, the backend and frontend locally before manual end-to-end testing. The automated API tests do not need a database.

## Automated Checks

From `server`, run `npm test`. The suite covers `GET /api/health`, malformed incident IDs and unknown API routes. From `client`, run `npm run build` to verify the production bundle.

## API Tests

1. `GET /api/health`
2. `POST /api/incidents` with all required fields.
3. `GET /api/incidents`
4. `GET /api/incidents/:id`
5. `PATCH /api/incidents/:id` with a severity change.
6. `PATCH /api/incidents/:id` with `status: Resolved`.
7. `POST /api/incidents/:id/notes`
8. `GET /api/incidents?search=DNS&severity=High&status=New&sort=newest`
9. `GET /api/incidents/dashboard`
10. `DELETE /api/incidents/:id`

## Invalid Request Tests

- Submit an incident without `title`, `description`, `affectedIp`, `category`, or `assignedAnalyst`.
- Submit an invalid IPv4 address.
- Submit invalid severity or status values.
- Use `not-an-object-id` in an incident route.
- Delete or retrieve an unknown valid ObjectId.

## Independent UI Verification

- Confirm dashboard statistics match the API response.
- Open **How it works** and verify the workflow explanation, chart labels and sample-data note are clear at desktop and mobile widths.
- Confirm create and edit forms persist values.
- Confirm changing status and severity creates timeline entries.
- Confirm notes appear chronologically in both the detail view and MongoDB incident document.
- Confirm mobile navigation and tables remain usable.
