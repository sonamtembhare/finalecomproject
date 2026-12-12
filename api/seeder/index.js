// Database seeder entry point.
//
//   npm run seed                     # admin (if missing) + products
//   npm run seed:admin               # admin account only
//   npm run seed:products            # products only
//   npm run seed:products:reset      # replace seeded products, then insert
//
// Every step is idempotent, so it is safe to run repeatedly.

const config = require("../config")
const db = require("../config/db")
const { admin } = require("../models")
const bcrypt = require("bcryptjs")
const seedProducts = require("./seed-products")

const seedAdmin = async () => {
    const [existing] = await db.select().from(admin).limit(1)
    if (existing) {
        console.log("Admin account already exists; skipping.")
        return { inserted: false }
    }

    const hash = await bcrypt.hash(config.ADMIN_PASSWORD, 10)
    await db.insert(admin).values({
        name: config.ADMIN_NAME,
        email: config.ADMIN_EMAIL,
        password: hash,
    })
    console.log("Admin seed complete.")
    return { inserted: true }
}

const parseArgs = (argv) => ({
    admin: argv.includes("--admin"),
    products: argv.includes("--products"),
    reset: argv.includes("--reset"),
    update: argv.includes("--update"),
})

const main = async () => {
    const args = parseArgs(process.argv.slice(2))
    const runAll = !args.admin && !args.products

    if (runAll || args.admin) {
        await seedAdmin()
    }
    if (runAll || args.products) {
        await seedProducts({ reset: args.reset, update: args.update })
    }
}

if (require.main === module) {
    main()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error("Seed failed:", error.message)
            process.exit(1)
        })
}

module.exports = { seedAdmin, seedProducts, main }
