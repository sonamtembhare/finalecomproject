require("dotenv").config()

const NODE_ENV = process.env.NODE_ENV || "development"
const isProduction = NODE_ENV === "production"

const parseOrigins = (value) =>
    String(value || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)

const FRONTEND_LIVE_URL = process.env.FRONTEND_LIVE_URL
const FRONTEND_LOCAL_URL = process.env.FRONTEND_LOCAL_URL

// Hosted Postgres integrations (Vercel/Neon) expose the connection string under
// different names depending on how the database was attached to the project.
// Accept the common aliases so production does not silently fall back to a
// localhost connection when DATABASE_URL is not the provisioned variable.
const DATABASE_URL = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.NEON_DATABASE_URL,
    process.env.DATABASE_URI,
    process.env.DB_URL,
]
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .find(Boolean)

// Without a connection string `pg` silently falls back to localhost:5432, which
// shows up as ECONNREFUSED 127.0.0.1:5432 on hosted platforms such as Vercel.
if (!DATABASE_URL) {
    throw new Error(
        "DATABASE_URL is not configured. Set DATABASE_URL (or POSTGRES_URL / POSTGRES_PRISMA_URL / NEON_DATABASE_URL) in the environment. On Vercel, add it under Project Settings -> Environment Variables, then redeploy.",
    )
}

let databaseProtocol
try {
    databaseProtocol = new URL(DATABASE_URL).protocol
} catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.")
}
if (databaseProtocol !== "postgres:" && databaseProtocol !== "postgresql:") {
    throw new Error("DATABASE_URL must use the postgres:// or postgresql:// protocol.")
}

// Origins allowed to make credentialed cross-site requests. Explicit
// allow-listing is preferred over a wildcard so a browser cannot call the API
// with cookies from an unrelated site.
const corsOrigins = [
    ...(isProduction ? [FRONTEND_LIVE_URL] : [FRONTEND_LOCAL_URL]),
    ...parseOrigins(process.env.CORS_ORIGINS),
    // Expo web dev server (React Native for web).
    ...(isProduction ? [] : ["http://localhost:8081"]),
].filter(Boolean)

const config = {
    NODE_ENV,
    isProduction,
    PORT: Number(process.env.PORT) || 5000,

    FRONTEND_LIVE_URL,
    FRONTEND_LOCAL_URL,
    FRONTEND_URL: isProduction ? FRONTEND_LIVE_URL : FRONTEND_LOCAL_URL,
    CORS_ORIGINS: [...new Set(corsOrigins)],

    DATABASE_URL,

    // Admin bootstrap credentials (used by the seeder only).
    ADMIN_NAME: process.env.ADMIN_NAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,

    JWT_SECRET: process.env.JWT_SECRET,
    ADMIN_TOKEN_TTL: process.env.ADMIN_TOKEN_TTL || "1h",
    CUSTOMER_TOKEN_TTL: process.env.CUSTOMER_TOKEN_TTL || "7d",
    CUSTOMER_TOKEN_TTL_MS: 7 * 24 * 60 * 60 * 1000,

    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,

    // Outgoing mail (customer OTP delivery).
    EMAIL: process.env.EMAIL?.trim(),
    EMAIL_PASS: process.env.EMAIL_PASS,
    SMTP_HOST: process.env.SMTP_HOST?.trim(),
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_SECURE: process.env.SMTP_SECURE === "true",
    SMTP_USER: process.env.SMTP_USER?.trim() || process.env.EMAIL?.trim(),
    SMTP_PASS: process.env.SMTP_PASS || process.env.EMAIL_PASS,
}

// Fail fast on a missing or placeholder signing secret. A weak secret lets an
// attacker forge admin sessions (OWASP A02: Cryptographic Failures).
const INSECURE_SECRETS = new Set(["", "secret", "changeme", "password", "jwt_secret"])
if (!config.JWT_SECRET || config.JWT_SECRET.length < 32 || INSECURE_SECRETS.has(config.JWT_SECRET)) {
    const message =
        "JWT_SECRET must be set to a random value of at least 32 characters."
    if (isProduction) {
        throw new Error(message)
    }
    console.warn(`[config] ${message} (continuing in ${NODE_ENV} mode).`)
}

module.exports = config
