# Code0 Development Activities

This log records specific Code0-assisted work and how each result was independently checked.

## 1. Understanding and planning the application

- **Code0 helped with:** Reviewing the existing SentinelDesk structure and shaping the assessment work into implementation and verification steps.
- **Independent verification:** Read the React routes/pages, Express routes/controllers, Mongoose models, package scripts and environment examples in the checkout.
- **Outcome:** Confirmed the existing product covers incident CRUD, dashboard summaries, notes and activity history; identified a visual guide and automated API checks as useful assessment additions.

## 2. Making API behavior testable without MongoDB

- **Code0 helped with:** Separating Express app setup from database connection startup and adding Node's built-in HTTP tests.
- **Independent verification:** Ran `npm test` from `server`; all 3 tests passed for health response, malformed incident ID and unknown route.
- **Outcome:** A small repeatable API check suite runs without database setup; database-backed workflows remain in the manual testing guide.

## 3. Building the visual incident-response guide

- **Code0 helped with:** Adding a responsive guide page that explains the response stages, key workflows, incident information and dashboard chart meaning.
- **Independent verification:** Ran `npm run build` from `client`; Vite completed the production build. Reviewed chart labels and guide links against the existing dashboard and incident routes.
- **Outcome:** Visitors can navigate to **How it works** to understand the application before using the incident queue. Example chart figures are labeled illustrative.

## 4. Preparing deployment and assessment documentation

- **Code0 helped with:** Drafting Render Blueprint configuration and documenting MongoDB Atlas setup, environment variables, demo steps, API routes and limitations.
- **Independent verification:** Checked that local `.env` files remain excluded by `.gitignore`, `.env.example` contains placeholders rather than credentials, and deployment documentation distinguishes repository hosting from running the MERN services.
- **Outcome:** The repository contains deployment instructions and a Blueprint starter. A public deployment still requires connecting the repository and configuring the user's Render and Atlas accounts.

## 5. Adding authentication before public access

- **Code0 helped with:** Implementing email/password registration and login, protected incident routes, secure session cookies, rate limits, and sign-out.
- **Independent verification:** Ran `npm test` from `server`; all 8 API checks passed, including anonymous access denial, weak and bcrypt-overlong password rejection, disallowed Origin rejection and logout cookie clearing. Ran `npm run build` from `client`; Vite completed successfully.
- **Outcome:** Incident workflows require a valid session. Security review findings about bcrypt's 72-byte input limit and client-controlled note authorship were fixed. Accounts intentionally share one demo workspace; do not use confidential incident data.
