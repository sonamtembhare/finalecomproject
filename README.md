# Ecom monorepo

Three apps that share one API and one database.

| App | Stack | Dev |
| --- | --- | --- |
| [`api/`](./api) | Express 5, Drizzle ORM, PostgreSQL | `npm run dev` → `:5000` |
| [`web/`](./web) | React 19, Vite, RTK Query, Bootstrap 5 | `npm run dev` → `:5173` |
| [`mobile/`](./mobile) | Expo SDK 58, React Native, Paper | `npx expo start` |

## Features

- **Storefront + admin.** Products, cart, cash-on-delivery checkout, and an
  admin panel for products, customers, and orders.
- **Real admin dashboard.** `GET /admin/stats` returns live product, customer,
  order, revenue, best-seller, and low-stock figures; the web dashboard renders
  them (`web/src/pages/admin-dashboard`).
- **60-product seeder.** `api/seeder` seeds 60 products across clothing,
  footwear, and accessories. Every product has a distinct, on-topic image
  resolved from Unsplash and stored in `data/products.json`.
- **OWASP-hardened API.** helmet, explicit CORS allow-list, body/upload caps,
  rate limiting, role-checked sessions, validated input, and non-leaking errors.
- **Cookie-based auth for customers and admins.** Customer and admin sessions
  use HttpOnly JWT cookies with a `role` claim; the mobile app restores sessions
  on launch via the `me` endpoints.
- **Centralised mobile config.** `mobile/src/config/index.js` is the only place
  that reads `process.env`.
- **OpenCode skills and agents.** Reusable workflows in `.opencode/skills/` and
  specialised subagents in `.opencode/agents/`.

## Quick start

```bash
# API
cd api
npm install
npm run seed        # owner admin (if missing) + 60 products
npm run dev

# Web
cd web
npm install
npm run dev

# Mobile
cd mobile
npm install
npx expo start
```

The API reads `api/.env` (see `api/config/index.js`); the web app reads
`web/.env`; the mobile app reads `mobile/.env` (copy `mobile/.env.example`).
`.env` files are git-ignored.

## Documentation

- Project-wide rules: [`AGENTS.md`](./AGENTS.md)
- Mobile API contract: [`mobile/API_MAPPING.md`](./mobile/API_MAPPING.md)
