const { text } = require("drizzle-orm/pg-core")
const { timestamp } = require("drizzle-orm/pg-core")
const { serial } = require("drizzle-orm/pg-core")
const { pgTable } = require("drizzle-orm/pg-core")

const customer = pgTable("customer", {
    id: serial().primaryKey(),
    name: text().notNull(),
    email: text().notNull().unique(),
    mobile: text().notNull().unique(),
    address: text().notNull(),
    gender: text().notNull(),
    // Null until the customer creates an account. Guest checkout customers
    // (created by placing an order) have no password.
    password: text(),
    otp: text(),
    otpExpiry: timestamp("otp_expiry"),
    status: text().notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
})
module.exports = customer