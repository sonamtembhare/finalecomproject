# Project instructions

E-commerce monorepo with three independent apps. Read the nearest `AGENTS.md`
when working inside a subfolder (`api/`, `web/`, `mobile/`).

| App | Stack | Port | Purpose |
| --- | --- | --- | --- |
| `api/` | Express 5 + Drizzle ORM + PostgreSQL (Neon) | 5000 | REST API and data layer |
| `web/` | React 19 + Vite + RTK Query + Bootstrap 5 | 5173 | Storefront and admin panel |
| `mobile/` | Expo SDK 58 + React Native + RTK Query + Paper | 8081 | Customer storefront and admin |

## Golden rules

- **Environment variables are centralised.** The mobile app reads `process.env`
  only in `mobile/src/config/index.js`. The API reads it only in `api/config`.
  The web app reads `import.meta.env` only in `web/src/config.js`. Never read
  environment values directly anywhere else.
- **Server state is owned by the API.** Redux/RTK Query holds responses and
  light UI state; it never becomes a second source of truth for prices, stock,
  orders, or sessions.
- **Sessions are cookie-based and HttpOnly.** Admin uses `token`; customers use
  `customer_token`. Tokens carry a `role` claim (`admin` / `customer`) and the
  middleware checks it. Never weaken that check.
- **Never leak secrets or internal errors.** Error responses carry only a safe
  `message`. `api/.env` is not committed or echoed.
- Keep changes consistent with the surrounding code: CommonJS in `api/`, ES
  modules elsewhere, RTK Query for data fetching.

## Commands

Run these in the relevant app folder.

```bash
# api
npm run dev            # nodemon
npm run seed           # owner admin (if missing) + products
npm run seed:products  # products only (idempotent)
npm run seed:products:update
npm run seed:products:reset
npm run seed:images    # regenerate product image URLs from the catalog

# web
npm run dev
npm run lint
npm run build

# mobile
npx expo start
npx expo lint
npx expo export --platform android
```

## Verification

- API: start it and exercise the changed route; confirm status codes, that
  unauthenticated/role-confused requests are rejected, and that security headers
  are present.
- Web: `npm run lint` and `npm run build` both pass.
- Mobile: `npx expo export --platform android` bundles without errors.
- Report what you changed, the exact checks you ran, and any behaviour left
  unverified. Do not claim a check passed if you did not run it.

## Skills and agents

Reusable workflows live in `.opencode/skills/`. Specialised subagents live in
`.opencode/agents/`. Prefer them over re-deriving steps from scratch.
