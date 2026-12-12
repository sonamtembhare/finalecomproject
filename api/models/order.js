const { text } = require("drizzle-orm/pg-core")
const { integer } = require("drizzle-orm/pg-core")
const { serial } = require("drizzle-orm/pg-core")
const { pgTable } = require("drizzle-orm/pg-core")
const customer = require("./customer")
const product = require("./product")
const { timestamp } = require("drizzle-orm/pg-core")

const order = pgTable("order", {
    id: serial().primaryKey(),
    status: text().notNull().default("placed"),
    customer_id: integer().references(() => customer.id),
    product_id: integer().references(() => product.id),
    qty: integer().notNull(),
    created_id: timestamp().defaultNow(),
})
module.exports = order