# Fix Summary: TypeError in auth.routes.js

## Problem
API crashed on startup with: `TypeError: argument handler must be a function`
at `routes/auth.routes.js:28:6`

## Root Cause
Import name mismatch between `api/routes/auth.routes.js` and `api/controllers/auth.controller.js`:

- Routes file (line 8, 28) imported/used `customerLogin`
- Controller exports `customerLoginRequestOtp` — no `customerLogin` export existed
- Since `customerLogin` was `undefined`, Express threw `TypeError: argument handler must be a function`

## Fix Applied
**File:** `api/routes/auth.routes.js`

| Line | Before | After |
|------|--------|-------|
| 8 | `customerLogin,` | `customerLoginRequestOtp,` |
| 28 | `.post("/customer/signin", authLimiter, customerLogin)` | `.post("/customer/signin", authLimiter, customerLoginRequestOtp)` |

## Verification
- API starts successfully (no crash)
- `POST /api/auth/customer/signin` now correctly routes to `customerLoginRequestOtp` handler
- The OTP-based customer login flow is properly wired: customer provides email → OTP sent to registered email → verified via `/customer/verify-otp`

## Note
The `web PARSE_ERROR` about `PublicNavbar.jsx:91` is a pre-existing frontend JSX syntax issue, **unrelated** to this API fix. It would require a separate frontend change to resolve.

---
Fixed: 2026-12-15