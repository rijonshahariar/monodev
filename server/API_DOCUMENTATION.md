# MonoDev API and Postman Guide

This guide documents the HTTP routes implemented by the MonoDev server and explains how to exercise them with the included Postman collection.

## Files

- Postman collection: [`postman/monodev-api.postman_collection.json`](./postman/monodev-api.postman_collection.json)
- Server entry point: [`server.ts`](./server.ts)
- User routes: [`routes/userRoutes.ts`](./routes/userRoutes.ts)
- Project routes: [`routes/projectRoutes.ts`](./routes/projectRoutes.ts)

## Run and configure the server

The server listens on port `3000`.

1. Configure the server's required environment values: `DATABASE_URL`, `TRUSTED_ORIGINS`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `OPENROUTER_API_KEY`, `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET`. `TRUSTED_ORIGINS` is a comma-separated origin list. Do not put secret values in the collection or source control.
2. Ensure PostgreSQL and the external services needed by the request are available.
3. From the `server` directory run:

   ```powershell
   npm run start
   ```

4. In Postman, import `postman/monodev-api.postman_collection.json`. Set the collection variable `baseUrl` to the server origin, by default `http://localhost:3000`. Add that origin to `TRUSTED_ORIGINS` and use it for `BETTER_AUTH_URL`.
5. Change the sample `email`, `password`, and `name` values in Postman. Keep credentials and webhook secrets in a local Postman environment/secret variable and never export them to a shared collection.

The collection has executable Postman tests. To view results, open the **Test Results** tab after sending a request. Requests are grouped into Server, Authentication, User API, Project API, and Stripe Webhook folders.

## Authentication workflow

Protected application routes accept either a Better Auth session cookie or a JWT bearer token. This collection uses the JWT:

1. Send **Sign up with email and password** once for a new email, or **Sign in with email and password** for an existing account. Postman should retain the `auth_session` cookie.
2. Optionally send **Get current session** to verify the session cookie.
3. Send **Get JWT for protected APIs**. The response token is saved to the `token` collection variable and sent as `Authorization: Bearer {{token}}` on protected requests.
4. Send **Sign out** to end the session. Get a fresh JWT after signing in again.

The JWT expires after 15 minutes. If a protected request returns `401`, sign in and request a new JWT. Better Auth is mounted at `/api/auth/*`; the collection includes the email/password and token/session endpoints used by the configured client.

## Request variables

| Variable | Purpose |
|---|---|
| `baseUrl` | Server origin, including scheme and port |
| `email`, `password`, `name` | Better Auth test account values |
| `token` | Set automatically by **Get JWT for protected APIs** |
| `projectId` | Set automatically by **Create project (AI generation)** |
| `versionId` | Set from the first version returned by **Get owned project** |
| `initialPrompt`, `revisionPrompt` | AI creation/revision request inputs |
| `htmlCode` | Complete HTML document used by **Save project HTML** |
| `planId` | Credit purchase plan: `basic`, `pro`, or `enterprise` |
| `stripeWebhookSecret` | Local signing secret matching server `STRIPE_WEBHOOK_SECRET` |

Collection variable values for `email`, `password`, and `stripeWebhookSecret` are examples only. Use Postman's local/current-value support for credentials and secrets.

## Routes

`{{baseUrl}}` refers to the server origin. JSON bodies use `Content-Type: application/json`. Unless marked public, the application routes in the tables below require `Authorization: Bearer <JWT>` or a valid Better Auth session cookie. Error bodies generally have the form `{ "message": "..." }`.

### Server

| Method | Path | Auth | Success |
|---|---|---|---|
| `GET` | `/` | Public | `200` plain text `Server is Live!` |

### Better Auth

Better Auth handles requests at `/api/auth/*`. These configured email/password and session/JWT endpoints are included in the collection:

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/sign-up/email` | Create an email/password account. JSON fields: `name`, `email`, `password`. |
| `POST` | `/api/auth/sign-in/email` | Sign in. JSON fields: `email`, `password`. |
| `GET` | `/api/auth/get-session` | Get the current session from the auth cookie. |
| `GET` | `/api/auth/token` | Get a short-lived JWT from the authenticated session. |
| `POST` | `/api/auth/sign-out` | End the session and clear its cookie. |

The Better Auth handler also owns any other `/api/auth/*` routes it exposes. This documentation and collection cover the auth operations used by this application; consult the configured Better Auth version for additional built-in endpoints.

### User API

| Method | Path | Body | Success and behavior |
|---|---|---|---|
| `GET` | `/api/user/credits` | — | `200` `{ "credits": number }` |
| `GET` | `/api/user/transactions` | — | `200` `{ "transactions": [...] }`; paid transactions, newest first. |
| `POST` | `/api/user/project` | `{ "initial_prompt": string }` | `200` `{ "projectId": string }`; AI generation consumes 5 credits. Requires OpenRouter. |
| `GET` | `/api/user/project/:projectId` | — | `200` `{ "project": {...} }`; includes conversations and versions, oldest first. |
| `GET` | `/api/user/projects` | — | `200` `{ "projects": [...] }`; owned projects, newest updated first. |
| `GET` | `/api/user/publish-toggle/:projectId` | — | `200` `{ "message": "Project Published" \| "Project Unpublished" }`. Toggles publish state. **This GET changes state.** |
| `POST` | `/api/user/purchase-credits` | `{ "planId": "basic" \| "pro" \| "enterprise" }` | `200` `{ "payment_link": string }`; creates a pending transaction and Stripe Checkout session. Requires Stripe configuration and an `Origin` header. |

Credit plans are defined in the server as:

| `planId` | Credits | Price |
|---|---:|---:|
| `basic` | 100 | USD 5 |
| `pro` | 400 | USD 19 |
| `enterprise` | 1000 | USD 49 |

### Project API

| Method | Path | Auth | Body | Success and behavior |
|---|---|---|---|---|
| `POST` | `/api/project/revision/:projectId` | Required | `{ "message": string }` | `200` `{ "message": "Changes made successfully" }`; AI revision consumes 5 credits. |
| `PUT` | `/api/project/save/:projectId` | Required | `{ "code": string }` | `200` `{ "message": "Code saved successfully" }`; `code` must contain a complete HTML document. |
| `GET` | `/api/project/rollback/:projectId/:versionId` | Required | — | `200` `{ "message": "Version rolled back successfully" }` |
| `DELETE` | `/api/project/delete/:projectId` | Required | — | `200` `{ "message": "Project deleted successfully" }`; permanently deletes the project. |
| `PUT` | `/api/project/rename/:projectId` | Required | `{ "name": string }` | `200` `{ "message": "Project renamed successfully", "name": string }`; name must not be blank. |
| `GET` | `/api/project/preview/:projectId` | Required | — | `200` `{ "project": {...} }`; includes versions. |
| `GET` | `/api/project/published` | Public | — | `200` `{ "projects": [...] }` |
| `GET` | `/api/project/published/:projectId` | Public | — | `200` `{ "code": string }`; only if the project is published and has code. |

Project IDs and version IDs belong to the authenticated user for protected routes. The API returns `404` when a project or version does not exist or is not owned by the caller.

### Stripe webhook

| Method | Path | Auth | Content type | Behavior |
|---|---|---|---|---|
| `POST` | `/api/stripe` | Stripe signature | Raw `application/json` | Verifies the `Stripe-Signature` header. On `payment_intent.succeeded`, it locates the Checkout session and credits the corresponding user. |

The collection's **Payment intent succeeded** request signs the exact raw JSON body in a Postman pre-request script using `stripeWebhookSecret`. Before sending it:

1. Set `stripeWebhookSecret` locally to the same endpoint signing secret as the server's `STRIPE_WEBHOOK_SECRET`.
2. Replace `pi_replace_with_real_payment_intent` in the request body with the PaymentIntent ID from a completed MonoDev Checkout session. Its Checkout session must contain MonoDev's transaction metadata.
3. Send the request promptly; the generated timestamped signature is short-lived.

Do not use a fabricated payment intent ID to test successful crediting: after signature verification, the handler queries Stripe for a corresponding Checkout session. A bad signature returns `400`. If `STRIPE_WEBHOOK_SECRET` is unset, the current server handler does not send a response; configure it before testing.

## Suggested Postman run order

For a complete local demonstration that exercises creation, editing, publication, billing initiation, and deletion:

1. **Health check**
2. **Sign up with email and password** (once) or **Sign in with email and password**
3. **Get current session**, then **Get JWT for protected APIs**
4. **Get credits**
5. **Create project (AI generation)** (requires 5 credits, OpenRouter access, and a working database)
6. **Get owned project** (captures `versionId`) and **List owned projects**
7. **Rename project**, **Get project preview data**, **Save project HTML**, **Create AI revision**, and **Rollback to version**
8. **Toggle project publication** once to publish; then **List published projects** and **Get published project code**
9. **Create Stripe Checkout link** (creates a pending transaction; it does not itself grant credits)
10. Test **Payment intent succeeded** only with an actual completed test-mode checkout and its real PaymentIntent ID. Stripe's test cards and dashboard are managed by Stripe.
11. **Get paid transactions** and **Get credits** after webhook completion.
12. **Delete project** last if you want to clean up the test project; deletion is irreversible.
13. **Sign out**

Requests can also be sent individually by filling in `projectId` and `versionId` manually. AI generation/revision, checkout creation, and successful webhook processing depend on their respective external services.

## Status codes to expect

| Status | Meaning |
|---|---|
| `200` | Successful application response. |
| `400` | Invalid request data, unknown purchase plan, invalid HTML, or invalid Stripe signature. |
| `401` | Missing/invalid session or bearer JWT. |
| `403` | Not enough credits to generate or revise. |
| `404` | User, owned project, or version was not found. |
| `500` | Unexpected server, database, or external-service error. |
| `502` | AI provider did not return a valid HTML document. |

The application currently returns some third-party or database error messages in `message`; exact details can vary by environment.
