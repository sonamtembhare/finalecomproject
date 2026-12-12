# API instructions

Express 5 + Drizzle ORM + PostgreSQL. CommonJS modules.

## Layout

```text
config/       config/index.js (env, fail-fast) and config/db.js (pool + drizzle)
models/       Drizzle table definitions (product, customer, order, admin)
controllers/  Thin HTTP handlers; map errors to status codes
services/     Business logic and SQL (public, admin, auth)
validators/   Input parsing + validation, throws ValidationError (400)
middlewares/  auth.middleware (requireAdmin/requireCustomer), security, error
routes/       auth, admin, public
seeder/       index.js + seed-products.js + generate-product-images.js
drizzle/      Generated SQL migrations
```

## Conventions

- Responses use `{ message, result? }`. Errors are `{ message }` only.
- Controllers catch errors and delegate to a `sendError` helper that turns
  `ValidationError` / `ApiError` into their status code and everything else into
  a generic 500.
- All SQL goes through Drizzle (parameterised); never interpolate user input
  into raw SQL.
- Validate every request body/query/param in `validators/` before use.
- Environment access happens only in `config/index.js`.

## Auth

- Admin: `POST /auth/admin/signin` sets the `token` cookie (1h). Claims
  `{ id, role: "admin" }`. Guard with `requireAdmin`.
- Customer: `POST /auth/customer/register` and `/signin` set `customer_token`
  (7d). Claims `{ id, role: "customer" }`. Guard with `requireCustomer`.
- The middleware MUST verify `role`. Customer ids and admin ids are separate
  sequences, so trusting an id alone would allow privilege escalation.
- Passwords use bcrypt (cost 12). Sign-in failures return a generic message.

## Security checklist (OWASP)

- helmet headers enabled; `x-powered-by` disabled; `trust proxy` set.
- CORS uses an explicit allow-list from `config.CORS_ORIGINS` with credentials.
- `express.json` / `urlencoded` are capped at 100 KB.
- Rate limits: global `apiLimiter`, stricter `authLimiter` on sign-in/register,
  `writeLimiter` on state-changing routes.
- Uploads: single `hero` field, images only, max 5 MB (`utils/upload.js`).
- Central error handler never returns stack traces or DB errors.

## Commands

```bash
npm run dev
npm run seed:products
npm run seed:products:update
npm run seed:images
```
