import { after, before, test } from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-with-at-least-32-characters";
const { default: app } = await import("../app.js");
const { loadDemoIncidents } = await import("../controllers/incidentController.js");
const { default: Incident } = await import("../models/Incident.js");
const { default: Activity } = await import("../models/Activity.js");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve()))
  );
});

test("health endpoint reports healthy without connecting to MongoDB", async () => {
  const response = await fetch(`${baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, status: "healthy" });
});

test("incident endpoints require authentication before handling IDs", async () => {
  const response = await fetch(`${baseUrl}/api/incidents/not-an-object-id`);

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Authentication required",
  });
});

test("demo incident loading requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/incidents/demo-data`, {
    method: "POST",
  });

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Authentication required",
  });
});

test("demo data adds missing fictional incidents without replacing existing records", async (t) => {
  const originalDistinct = Incident.distinct;
  const originalInsertMany = Incident.insertMany;
  const originalActivityInsertMany = Activity.insertMany;
  let insertedActivities = [];
  let incidentInsertCalls = 0;
  let existingDemoIds = new Set();

  t.after(() => {
    Incident.distinct = originalDistinct;
    Incident.insertMany = originalInsertMany;
    Activity.insertMany = originalActivityInsertMany;
  });

  Incident.distinct = async (_field, filter) =>
    filter._id.$in.filter((id) => existingDemoIds.has(id));
  Incident.insertMany = async (documents) => {
    incidentInsertCalls += 1;
    documents.forEach(({ _id }) => existingDemoIds.add(_id));
    return documents.map((document) => ({ ...document }));
  };
  Activity.insertMany = async (documents) => {
    insertedActivities = documents;
    return documents;
  };

  const response = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextError;

  await loadDemoIncidents({}, response, (error) => {
    nextError = error;
  });

  assert.equal(nextError, undefined);
  assert.equal(response.statusCode, 201);
  assert.equal(response.body.count, 7);
  assert.equal(response.body.data.length, 7);
  assert.equal(new Set(response.body.data.map(({ _id }) => _id)).size, 7);
  assert.equal(insertedActivities.length, 7);

  existingDemoIds = new Set([...existingDemoIds].slice(0, 2));
  await loadDemoIncidents({}, response, (error) => {
    nextError = error;
  });

  assert.equal(nextError, undefined);
  assert.equal(response.statusCode, 201);
  assert.equal(response.body.count, 5);
  assert.equal(incidentInsertCalls, 2);
  assert.equal(insertedActivities.length, 5);

  response.statusCode = 200;
  await loadDemoIncidents({}, response, (error) => {
    nextError = error;
  });

  assert.equal(nextError, undefined);
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.count, 0);
  assert.equal(incidentInsertCalls, 2);
});

test("registration validates password length before accessing the database", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "analyst@example.com", password: "short" }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Password must be between 12 and 128 characters",
  });
});

test("registration rejects passwords longer than bcrypt's UTF-8 byte limit", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "analyst@example.com", password: "a".repeat(73) }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Password must not exceed 72 UTF-8 bytes",
  });
});

test("disallowed browser origins cannot submit auth requests", async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: {
      origin: "https://attacker.example",
      "content-type": "application/json",
    },
    body: JSON.stringify({ email: "analyst@example.com", password: "long-password-123" }),
  });

  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Origin is not allowed",
  });
});

test("protected auth endpoints reject missing and invalid sessions", async () => {
  const missing = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(missing.status, 401);

  const invalid = await fetch(`${baseUrl}/api/auth/me`, {
    headers: { cookie: "sentineldesk_session=not-a-valid-token" },
  });
  assert.equal(invalid.status, 401);
});

test("logout clears the session cookie even if the session has expired", async () => {
  const response = await fetch(`${baseUrl}/api/auth/logout`, { method: "POST" });

  assert.equal(response.status, 200);
  assert.match(response.headers.get("set-cookie"), /Expires=Thu, 01 Jan 1970/);
});

test("unknown API routes return a JSON 404", async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), {
    success: false,
    message: "Route not found: /api/not-a-route",
  });
});
