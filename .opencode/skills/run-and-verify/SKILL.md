---
name: Run and Verify
description: How to start each app and the checks to run before declaring work done. Use when bringing up the stack or validating a change end to end.
---

# Run and verify

## Start

```bash
# api (needs a reachable DATABASE_URL in api/.env)
cd api && npm run dev            # http://localhost:5000/health

# web
cd web && npm run dev            # http://localhost:5173

# mobile
cd mobile && npx expo start      # scan with Expo Go / dev build
```

The API seeds with `npm run seed` (owner admin if missing + 60 products).

## Checks by app

| App | Command | Expectation |
| --- | --- | --- |
| api | signed-in + unauthenticated requests | 200 for allowed, 401/403 for role/unauth, `{ message }` errors |
| api | `curl -D - /health` | `helmet` headers present, no `x-powered-by` |
| web | `npm run lint` | no new errors |
| web | `npm run build` | builds successfully |
| mobile | `npx expo export --platform android` | bundle succeeds |

## End-to-end smoke

1. `GET /public/home` returns products with images.
2. `GET /admin/stats` is 401 without an admin cookie.
3. Register a customer, then `GET /auth/customer/me` returns the profile.
4. Sign out the customer; `me` returns 401.
5. Admin sign-in works; `/admin/stats` returns real counts.

Report the commands run and observed results, and list anything unverified.
