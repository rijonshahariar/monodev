# ![Project Image](https://github.com/user-attachments/assets/876c5722-7b9e-46f5-9a51-fac0dfd9ef8f)


# MonoDev

MonoDev is an AI-assisted website builder. Describe a website in natural language, generate a standalone HTML page, then preview and edit it, ask for AI revisions, manage versions, and publish projects for others to view.

## Features

- Email and password authentication with Better Auth
- AI prompt enhancement and HTML generation through OpenRouter
- Project editing, revisions, conversation history, and version rollback
- Public project publishing and community listing
- Credit balances and Stripe Checkout credit purchases

## Tech stack

- **Client:** React, TypeScript, Vite, Tailwind CSS
- **Server:** Node.js, Express, TypeScript
- **Auth and data:** Better Auth, Prisma, PostgreSQL
- **Integrations:** OpenRouter and Stripe

## Repository layout

```text
client/   React web application
server/   Express API, Better Auth configuration, Prisma schema and migrations
```

## Requirements

- Node.js and npm
- PostgreSQL
- An OpenRouter API key for AI generation and revisions
- Stripe credentials for credit checkout and webhook testing

## Local development

### 1. Configure the server

Create `server/.env` with the following values. Keep real credentials out of Git.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/monodev
TRUSTED_ORIGINS=http://localhost:5173,http://localhost:3000
BETTER_AUTH_URL=http://localhost:5173
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=replace-with-google-oauth-client-id
GOOGLE_CLIENT_SECRET=replace-with-google-oauth-client-secret
OPENROUTER_API_KEY=replace-with-your-openrouter-key
STRIPE_SECRET_KEY=replace-with-your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=replace-with-your-stripe-webhook-signing-secret
```

`TRUSTED_ORIGINS` is a comma-separated list of allowed origins. Add any origin from which you will use the app or test authentication. Optional OpenRouter metadata settings are `OPENROUTER_HTTP_REFERER` and `OPENROUTER_APP_NAME`; `NODE_ENV` controls secure cookie settings.

Install dependencies and apply the checked-in database migrations from the server directory:

```powershell
cd server
npm install
npx prisma migrate deploy
```

The server package's install step generates the Prisma client. Start the API in this terminal:

```powershell
npm run start
```

The API listens at `http://localhost:3000`.

### 2. Configure and run the client

The Vite dev server proxies `/api` requests to `http://localhost:3000`, so no API base URL is needed in the client environment. Install dependencies and start the Vite development server:

```powershell
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Ensure the client origin is included in the server's `TRUSTED_ORIGINS`.

For production, the client uses a same-origin `/api` proxy (configured in `client/vercel.json`) to forward API and auth requests to the server. If deploying the client somewhere other than Vercel, configure an equivalent proxy. Set the server's `BETTER_AUTH_URL` to the deployed **client origin** and include that origin in `TRUSTED_ORIGINS`. In Google Cloud Console, register `<BETTER_AUTH_URL>/api/auth/callback/google` as an authorized redirect URI. Apply database migrations to the production database with `npx prisma migrate deploy` from `server` before testing Google sign-in.

## API and Postman

The server API listens on port `3000`. See the [API documentation and Postman guide](server/API_DOCUMENTATION.md) for routes, authentication, request examples, and local setup. Import the [MonoDev Postman collection](server/postman/monodev-api.postman_collection.json) to exercise the API.

## Checks

Run these commands from the corresponding package directory:

```powershell
# Client
npm run lint
npm run build

# Server
npm run build
```

AI generation and revisions require a working OpenRouter configuration and sufficient credits. Checkout and webhook flows require Stripe configuration; see the Postman guide for webhook testing details.
