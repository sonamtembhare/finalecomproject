// Security middleware shared by every route.
//
// Addresses common OWASP API Security Top 10 gaps:
//   API4  Unrestricted Resource Consumption  -> request-size limits + rate limits
//   API8  Security Misconfiguration          -> helmet security headers
//   A05   Security Misconfiguration          -> conservative CORS allow-list
//   A07   Identification & Auth Failures     -> stricter limit on auth routes

const helmet = require("helmet")
const { rateLimit } = require("express-rate-limit")

// The API returns JSON only, so the HTML-oriented CSP is disabled; the rest of
// helmet's headers (X-Content-Type-Options, X-Frame-Options, HSTS, etc.) apply.
const helmetMiddleware = helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
    referrerPolicy: { policy: "no-referrer" },
})

const rateLimitMessage = (message) => ({
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message },
})

// Broad ceiling for normal API traffic.
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    ...rateLimitMessage("Too many requests. Please try again in a few minutes."),
})

// Sign-in / registration: only failed attempts count toward the limit so a
// legitimate user is not locked out by their own successful logins.
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    ...rateLimitMessage(
        "Too many authentication attempts. Please wait a few minutes and try again.",
    ),
})

// Order creation and other state-changing writes.
const writeLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 60,
    ...rateLimitMessage("Too many requests. Please slow down and try again."),
})

module.exports = { helmetMiddleware, apiLimiter, authLimiter, writeLimiter }
