---
name: OWASP API Security Baseline
description: Checklist and verification steps for keeping the Express/Drizzle API aligned with the OWASP API Security Top 10. Use when adding or reviewing API routes, auth, uploads, or middleware.
---

# OWASP API security baseline

Apply this whenever a route, auth flow, upload, or middleware changes. Every
item below maps to something already present in `api/` — keep it that way.

## Checklist

| OWASP area | What this repo does | Where |
| --- | --- | --- |
| API1 Broken object level auth | Order reads require the signed order-access cookie; admin routes require role `admin` | `middlewares/auth.middleware.js`, `services/public.service.js` |
| API2 Broken authentication | bcrypt (cost 12), generic sign-in errors, stricter auth rate limit | `services/auth.service.js`, `middlewares/security.js` |
| API3 Object property auth | Validators whitelist fields; `parseProductInput` builds the row explicitly | `validators/*` |
| API4 Resource consumption | 100 KB body cap, 5 MB image cap, rate limits, bounded pagination | `index.js`, `utils/upload.js`, `middlewares/security.js` |
| API5 Function level auth | `requireAdmin` / `requireCustomer` mounted before handlers | `routes/*` |
| API8 Misconfiguration | helmet, explicit CORS allow-list, `x-powered-by` off, `trust proxy` | `index.js`, `middlewares/security.js` |
| API10 Unsafe consumption | Outbound calls (Cloudinary, Unsplash) are server-side only | `utils/cloud.js` |

## Non-negotiables

- Verify the JWT `role` claim. A customer id can equal an admin id; checking the
  id alone is privilege escalation.
- Never return stack traces, SQL errors, or raw driver messages. The central
  error handler turns unknown errors into `500 { message: "Unexpected server error" }`.
- Sign-in and register must sit behind `authLimiter`.
- New write routes must sit behind `writeLimiter` and validate input first.

## Verify

Start the API and check, at minimum:

```bash
curl -s -D - -o /dev/null http://localhost:5000/health   # headers present
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5000/admin/stats   # 401
```

Then sign in as admin and as a customer and confirm each cannot call the
other's routes. Report the requests you sent and the status codes you saw.
