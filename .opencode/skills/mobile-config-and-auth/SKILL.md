---
name: Mobile Config and Auth
description: Centralised environment config and the cookie-based customer/admin auth flow in the Expo app. Use when touching mobile environment variables, login/logout, or session restore.
---

# Mobile config and auth

## Centralised environment

- `mobile/src/config/index.js` is the only file that reads `process.env`. It
  reads each `EXPO_PUBLIC_*` variable statically, applies defaults, and exports
  `config` plus `API_BASE_URL`, `PUBLIC_API_BASE_URL`, `AUTH_API_BASE_URL`, and
  `ADMIN_API_BASE_URL`.
- Add a variable by editing `mobile/.env`, reading it in the config, and
  exporting it. Update `mobile/.env.example` too.
- Consumers import from the config, never from `process.env`.

## Sessions (cookie-based, HttpOnly)

| Session | Cookie | Endpoints |
| --- | --- | --- |
| Customer | `customer_token` | `POST /auth/customer/{register,signin,signout}`, `GET /auth/customer/me` |
| Admin | `token` | `POST /auth/admin/{signin,signout}`, `GET /auth/admin/me` |

- RTK Query clients use `credentials: 'include'`; the platform cookie jar keeps
  the cookie, so no token is ever stored in Redux or SecureStore.
- `features/auth/authSlice.js` mirrors the public profile for rendering.
- `components/PersistenceGate.js` restores both sessions on launch by calling
  the `me` endpoints; a `401` means signed out.
- `features/admin/adminSlice.js` holds the admin profile; `AdminAppbar` signs
  out via `POST /auth/admin/signout`.
- `screens/CustomerAuthScreen.js` handles sign in and registration and prefills
  the delivery details (`features/customer`) from the returned profile.

## Verify

- `npx expo export --platform android` bundles.
- With the API running: register, confirm `GET /auth/customer/me` succeeds,
  sign out, confirm `me` returns `401`. Confirm a customer cookie cannot call
  `/admin/*`.
