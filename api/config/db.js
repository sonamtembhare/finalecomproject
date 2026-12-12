const { Pool } = require("pg")
const { drizzle } = require('drizzle-orm/node-postgres')
const config = require(".")


const pool = new Pool({
    connectionString: config.DATABASE_URL
})

const db = drizzle(pool)
module.exports = db