const { Pool } = require("pg")
const { drizzle } = require('drizzle-orm/node-postgres')
const config = require(".")

// Reuse one pool across warm serverless invocations so every request does not
// open a new connection against the hosted database.
const globalForDb = globalThis
const pool =
    globalForDb.__ecomDbPool ||
    new Pool({
        connectionString: config.DATABASE_URL,
        max: 5,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
        allowExitOnIdle: true,
    })

if (!globalForDb.__ecomDbPool) {
    globalForDb.__ecomDbPool = pool
    pool.on("error", () => {
        // Never log connection details; an idle client being closed (for
        // example by Neon) must not crash the process.
        console.error("[db] idle PostgreSQL client error")
    })
}

const db = drizzle(pool)
module.exports = db
