# MonoDev Project Report

## 1. Project information

| Item | Details |
|---|---|
| Project | MonoDev |
| Project type | AI-assisted website builder |
| Report basis | Current source code and Prisma schema in this repository |
| Client | Single-page web application |
| Server | JSON API and Better Auth handler |
| Database | PostgreSQL |

This report describes the implementation currently present in the repository. Hosting provider, production domain, operational ownership, and deployment topology are not specified in the source.

## 2. Executive summary

MonoDev lets users describe a website in natural language, generate a standalone HTML website with an AI model, preview and edit its code, request AI-assisted revisions, save versions, roll back to an earlier version, and publish projects to a public community listing. User accounts have a credit balance; creating a project and requesting a revision each consume five credits. Credit packages are purchased through Stripe Checkout.

The React client communicates with an Express API. Better Auth manages email/password accounts and sessions, and a JWT plugin provides short-lived bearer tokens for protected API requests. Prisma ORM connects the server to PostgreSQL. Website generation and prompt enhancement are performed through OpenRouter using the OpenAI SDK.

## 3. Objectives and scope

### Objectives

- Turn a written prompt into a single-page HTML website.
- Let a user manage, preview, edit, and revise their projects.
- Preserve generated versions and support rollback.
- Provide optional public discovery of published projects.
- Meter AI creation and revision through user credits.
- Provide a payment flow for purchasing more credits.

### Current functional scope

- Email/password sign-up and sign-in via Better Auth.
- User profile/session UI, projects, settings, usage, and billing views.
- AI prompt enhancement and HTML generation/revision.
- Project code editing and saving.
- Conversation and version history.
- Publish/unpublish toggle and public community listing.
- Stripe Checkout credit purchases and webhook-based credit granting.

The repository does not establish a separate hosting/deployment service for generated websites. The implemented publish feature exposes project code through public API endpoints and makes projects discoverable in the community listing.

## 4. Technology stack

### Frontend

| Technology | Use |
|---|---|
| React 19 | Component-based UI |
| TypeScript 5.9 | Static typing |
| Vite 7 | Development server and production bundling |
| React Router 7 | Client-side navigation |
| Tailwind CSS 4 and its Vite plugin | Utility-first styling |
| Axios | HTTP API client, cookies, and authorization interceptor |
| Better Auth React client | Authentication/session state and auth API calls |
| `@daveyplate/better-auth-ui` | Auth UI integration |
| Lucide React | Icons |
| Sonner | Toast notifications |
| `clsx`, `tailwind-merge`, `class-variance-authority` | Styling/class utilities |

The client source is under `client/src`. Route registration is in `client/src/App.tsx`; API configuration and token handling are in `client/src/config/axios.ts` and `client/src/lib/auth-client.ts`.

### Backend

| Technology | Use |
|---|---|
| Node.js with TypeScript | Server runtime and application language |
| Express 5 | HTTP server, middleware, and API routes |
| Better Auth | Email/password authentication, sessions, and JWT plugin |
| Prisma 7 | ORM, schema, migrations, and generated client |
| PostgreSQL | Relational persistence |
| `@prisma/adapter-pg` and `pg` | Prisma PostgreSQL driver adapter |
| OpenAI SDK | OpenRouter-compatible chat completions |
| OpenRouter | AI model gateway; configured model is `meta/muse-ember-1.1:free` |
| Stripe SDK | Checkout session creation and webhook verification |
| `dotenv` | Environment configuration |

## 5. System architecture and principal modules

```text
Browser (React/Vite)
  ├─ Better Auth client ── /api/auth/* ── Better Auth ── Prisma ── PostgreSQL
  └─ Axios ─────────────── /api/user/* and /api/project/*
                                    │
                                    ├─ Prisma ── PostgreSQL
                                    ├─ OpenRouter (prompt enhancement / HTML generation)
                                    └─ Stripe Checkout

Stripe ── signed webhook ── POST /api/stripe ── transaction and credit updates
```

| Module | Responsibility |
|---|---|
| `client/src/pages` | Home, project management/editor, preview, public view, community, pricing, settings, authentication, and loading screens |
| `client/src/components` | Navigation, project UI, editor/preview components, and settings sections |
| `server/routes` | Route registration and authentication middleware assignment |
| `server/controller` | Project, user/credit, and Stripe webhook behavior |
| `server/lib/auth.ts` | Better Auth configuration |
| `server/middlewares/auth.ts` | Bearer JWT or session-cookie authentication for protected routes |
| `server/lib/prisma.ts` | Prisma client using the PostgreSQL adapter |
| `server/config/openai.ts` | OpenRouter client, model, and request settings |
| `server/utils/html.ts` | Extracts a complete HTML document from model output |
| `server/prisma` | Database schema, migrations, and ERD source |

## 6. User-facing workflows

1. A visitor creates an account or signs in.
2. The user submits a website prompt from the home page.
3. The server verifies the user and credit balance, creates a project and conversation, deducts five credits, and requests prompt enhancement and HTML generation.
4. The generated HTML is stored as the current project code and as its initial version.
5. The user can open a project, inspect conversation/version history, edit and save code, or request an AI revision (five credits).
6. The user can preview code, roll back to a stored version, rename or delete a project, and publish or unpublish it.
7. Published projects appear in the community list and can be retrieved through public project endpoints.
8. A user can select a credit package, complete Stripe Checkout, and receive credits after the server processes Stripe's payment webhook.

## 7. API reference

### Conventions

- API base paths are relative to the configured client `VITE_BASE_URL`; the server listens on port `3000`.
- JSON endpoints use JSON request/response bodies unless noted.
- Protected routes accept either `Authorization: Bearer <JWT>` or the Better Auth session cookie.
- The client sends credentials and obtains a JWT for `/api/user/*` and protected `/api/project/*` routes.
- Error responses generally have the shape `{ "message": "..." }`. Exact status codes and messages below reflect the controller's current behavior.

### User routes: `/api/user`

| Method and path | Auth | Request | Success response | Behavior / common errors |
|---|---|---|---|---|
| `GET /credits` | Required | — | `{ "credits": number }` | `401` if unauthenticated; `404` if no user record |
| `GET /transactions` | Required | — | `{ "transactions": [{ id, planId, amount, credits, createdAt }] }` | Returns paid transactions for the authenticated user, newest first |
| `POST /project` | Required | `{ "initial_prompt": string }` | `{ "projectId": string }` | Creates the project and first version; consumes 5 credits; insufficient credits: `403`; invalid/unavailable generated HTML: `502` |
| `GET /project/:projectId` | Required | — | `{ "project": Project }` | Includes conversation and versions, each oldest first; `404` if not owned/found |
| `GET /projects` | Required | — | `{ "projects": Project[] }` | Lists the authenticated user's projects, newest updated first |
| `GET /publish-toggle/:projectId` | Required | — | `{ "message": "Project Published" \| "Project Unpublished" }` | Toggles publication state. This is a state-changing GET route in the current implementation. |
| `POST /purchase-credits` | Required | `{ "planId": "basic" \| "pro" \| "enterprise" }` | `{ "payment_link": string }` | Creates a pending transaction and Stripe Checkout session; unknown plan: `400` |

Credit packages currently defined in the server:

| `planId` | Credits | Amount |
|---|---:|---:|
| `basic` | 100 | USD 5 |
| `pro` | 400 | USD 19 |
| `enterprise` | 1000 | USD 49 |

### Project routes: `/api/project`

| Method and path | Auth | Request | Success response | Behavior / common errors |
|---|---|---|---|---|
| `POST /revision/:projectId` | Required | `{ "message": string }` | `{ "message": "Changes made successfully" }` | Requires 5 credits and a non-empty prompt; generates a revision, conversation entries, and a new version. Insufficient credits: `403`; invalid generated HTML: `502`. |
| `PUT /save/:projectId` | Required | `{ "code": string }` | `{ "message": "Code saved successfully" }` | Saves a complete HTML document as current code and clears the current version pointer; invalid/missing code: `400`. |
| `GET /rollback/:projectId/:versionId` | Required | — | `{ "message": "Version rolled back successfully" }` | Sets current code and current version to the selected version; missing project/version: `404`. |
| `DELETE /delete/:projectId` | Required | — | `{ "message": "Project deleted successfully" }` | Deletes a project owned by the authenticated user; missing/not-owned project: `404`. |
| `PUT /rename/:projectId` | Required | `{ "name": string }` | `{ "message": "Project renamed successfully", "name": string }` | Name must be a non-empty string; invalid name: `400`. |
| `GET /preview/:projectId` | Required | — | `{ "project": Project }` | Returns the owned project with versions; missing/not-owned project: `404`. |
| `GET /published` | Public | — | `{ "projects": Project[] }` | Lists projects whose `isPublished` field is true and includes the related user record. The current query does not restrict selected user fields. |
| `GET /published/:projectId` | Public | — | `{ "code": string }` | Returns current code only if the project exists, is published, and has code; otherwise `404`. |

### Authentication and payment endpoints

| Method and path | Auth | Details |
|---|---|---|
| Better Auth routes at `/api/auth/*` | Varies by operation | Mounted through Better Auth's Node handler. Email/password is enabled. The client uses Better Auth sign-in, sign-up, and session APIs. |
| Better Auth JWT token endpoint, requested by client as `/api/auth/token` | Authenticated session | The JWT plugin is configured with a 15-minute token lifetime. The client caches the returned token for 14 minutes and sends it as a bearer token on protected API requests. |
| `POST /api/stripe` | Stripe signature | Receives raw JSON for signature verification. The implemented handler processes `payment_intent.succeeded`, looks up its Checkout session metadata, marks its transaction paid, and increments the associated user's credits. |

`GET /` is a public health-style route returning `Server is Live!`.

## 8. Authentication and authorization

- **Authentication provider:** Better Auth, configured with the Prisma PostgreSQL adapter.
- **Credential flow:** Email/password authentication is enabled. No OAuth provider is configured in the inspected server auth setup.
- **Session storage:** Better Auth persists users, sessions, accounts, verifications, and signing keys in PostgreSQL.
- **Cookie:** Session cookie is named `auth_session`, configured `httpOnly`, scoped to `/`, and uses `sameSite=lax` in development or `sameSite=none` with `secure=true` in production.
- **JWT:** Better Auth's JWT plugin is configured for a 15-minute expiration. The client requests `/api/auth/token`, shares concurrent token requests, caches the token for 14 minutes, and clears its cache on a session signal.
- **Protected API authorization:** `protect` middleware first verifies a bearer JWT if present; otherwise, it resolves the session from request headers. It sets `req.userId` after successful authentication.
- **Resource ownership:** User project reads, updates, revisions, rollbacks, and deletes constrain records by both project ID and authenticated user ID. Published-project reads are public.
- **CORS:** Express allows origins listed in `TRUSTED_ORIGINS` and enables credentials.

## 9. Data model and ERD

PostgreSQL is the relational datastore. Prisma's schema is in `server/prisma/schema.prisma`. The diagram below summarizes its models and cardinalities; `Role` is an enum (`user`, `assistant`), not a table.

```mermaid
erDiagram
    User ||--o{ WebsiteProject : owns
    User ||--o{ Transaction : purchases
    User ||--o{ Session : authenticates
    User ||--o{ Account : has
    WebsiteProject ||--o{ Conversation : contains
    WebsiteProject ||--o{ Version : records

    User {
        String id PK
        String email
        String name
        String image "nullable"
        Int totalCreation "default 0"
        Int credits "default 20"
        DateTime createdAt
        DateTime updatedAt
        Boolean emailVerified
    }
    WebsiteProject {
        String id PK
        String name
        String initial_prompt
        String current_code "nullable"
        String current_version_index
        String userId FK
        Boolean isPublished
        DateTime createdAt
        DateTime updatedAt
    }
    Conversation {
        String id PK
        Role role
        String content
        DateTime timestamp
        String projectId FK
    }
    Version {
        String id PK
        String code
        String description "nullable"
        DateTime timestamp
        String projectId FK
    }
    Transaction {
        String id PK
        Boolean isPaid
        String planId
        Float amount
        Int credits
        String userId FK
        DateTime createdAt
        DateTime updatedAt
    }
    Session {
        String id PK
        DateTime expiresAt
        String token UK
        String userId FK
        String ipAddress "nullable"
        String userAgent "nullable"
    }
    Account {
        String id PK
        String accountId
        String providerId
        String userId FK
        String password "nullable"
        String accessToken "nullable"
        String refreshToken "nullable"
    }
    Verification {
        String id PK
        String identifier
        String value
        DateTime expiresAt
    }
    Jwks {
        String id PK
        String publicKey
        String privateKey
        DateTime expiresAt "nullable"
    }
```

`Verification` and `Jwks` are Better Auth support models and do not have user/project relationships. `current_version_index` is stored as a string and is not declared as a foreign key. Conversation and version rows are configured to cascade on project deletion; session, account, and transaction rows cascade on user deletion.

## 10. External services and integrations

### AI generation

The server uses the OpenAI SDK pointed at OpenRouter's API base URL. It uses model `meta/muse-ember-1.1:free`, enables reasoning, allows up to three retries, and sets a 60-second timeout. Project creation and revision each make two AI requests: one to enhance the user prompt and one to generate HTML. The result is accepted only when a complete `<!DOCTYPE html> ... </html>` document can be extracted.

### Payments

The server creates Stripe Checkout sessions in payment mode. Session metadata includes the transaction ID and `appId: ai-site-builder`. A Stripe webhook signature is verified using the configured endpoint secret. On `payment_intent.succeeded`, the transaction is marked paid and its credits are added to the user's balance.

## 11. Configuration and local development

### Environment variables

Set these in local environment files or the deployment environment. Do not commit secret values.

| Variable | Used for |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `TRUSTED_ORIGINS` | Comma-separated CORS and Better Auth trusted origins |
| `BETTER_AUTH_URL` | Better Auth base URL |
| `BETTER_AUTH_SECRET` | Better Auth signing/secret configuration |
| `NODE_ENV` | Cookie security and SameSite behavior |
| `OPENROUTER_API_KEY` | Required OpenRouter credential |
| `OPENROUTER_HTTP_REFERER` | Optional OpenRouter request metadata |
| `OPENROUTER_APP_NAME` | OpenRouter application title; defaults to `MonoDev` |
| `STRIPE_SECRET_KEY` | Stripe API credential |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature secret |
| `VITE_BASE_URL` | Client API/auth base URL |

The values are intentionally omitted from this report.

### Commands

Run commands from the corresponding package directory:

```powershell
# Client
cd client
npm install
npm run dev
npm run build
npm run lint

# Server (in a separate terminal)
cd server
npm install
npm run start
npm run build
```

The server listens on port `3000`. Prisma client generation is run by the server package's `postinstall` script. The schema and migration files are under `server/prisma`.

## 12. Quality, limitations, and operational considerations

- The package manifests provide client build/lint scripts and server build/start scripts; no automated test script is defined in either package manifest.
- API error responses generally expose the error message returned by the thrown exception. Production error normalization and structured logging are not defined here.
- Credit deduction and AI generation involve multiple database operations; the repository does not wrap the full workflow in a database transaction.
- The Stripe webhook handler shown handles `payment_intent.succeeded`; other event types are logged as unhandled. The source does not define webhook retry/reconciliation jobs.
- The webhook only enters event verification/handling when `STRIPE_WEBHOOK_SECRET` is configured.
- The publish toggle currently uses `GET` even though it changes state; this should be considered when designing caches, retries, or API integrations.
- Generated HTML includes script-capable content. Preview iframes use `sandbox="allow-scripts allow-same-origin"`; review whether this provides the intended isolation for untrusted generated content.
- The public published-project list includes related user records without a field-level selection. Limit public response fields if profile data should not be exposed.
- Production hosting, database backup/restore, monitoring, rate limits, privacy/data retention policy, and a deployment pipeline are not specified by the inspected repository and need separate operational decisions.

## 13. Conclusion

MonoDev is a full-stack AI website generation application with authentication, project/version management, public sharing, and paid credit packages. Its core architecture is React/TypeScript, Express/TypeScript, Better Auth, Prisma/PostgreSQL, OpenRouter, and Stripe. This report is grounded in the current repository implementation; operational and deployment details should be completed by the project owner before production handover.
