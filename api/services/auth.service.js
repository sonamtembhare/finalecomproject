// Customer account service: registration, sign-in, and profile lookup.
//
// Passwords are hashed with bcrypt (cost 12) and never returned. Sign-in errors
// are intentionally generic so the API does not reveal whether an email exists
// (OWASP A07: Identification and Authentication Failures).

const { eq } = require("drizzle-orm")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const db = require("../config/db")
const config = require("../config")
const { customer } = require("../models")

const BCRYPT_COST = 12

class ApiError extends Error {
    constructor(statusCode, message) {
        super(message)
        this.name = "ApiError"
        this.statusCode = statusCode
    }
}

const toCustomerProfile = (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    address: row.address,
    gender: row.gender,
    status: row.status,
    createdAt: row.createdAt,
})

const hashPassword = (password) => bcrypt.hash(password, BCRYPT_COST)

const issueCustomerToken = (id) =>
    jwt.sign({ id, role: "customer" }, config.JWT_SECRET, {
        expiresIn: config.CUSTOMER_TOKEN_TTL,
    })

// Creates an account, or claims an existing guest-checkout customer that has no
// password yet (the same person registering with matching details).
const registerCustomer = async (data) =>
    db.transaction(async (tx) => {
        const [byEmail] = await tx
            .select()
            .from(customer)
            .where(eq(customer.email, data.email))
            .limit(1)
        const [byMobile] = await tx
            .select()
            .from(customer)
            .where(eq(customer.mobile, data.mobile))
            .limit(1)

        if (byEmail && byMobile && byEmail.id !== byMobile.id) {
            throw new ApiError(
                409,
                "This email and phone number belong to different customers",
            )
        }

        const existing = byEmail || byMobile
        if (existing) {
            if (existing.status === "blocked") {
                throw new ApiError(
                    403,
                    "This account has been blocked. Please contact support.",
                )
            }
            const sameEmail = byEmail && byEmail.id === existing.id
            const sameMobile = byMobile && byMobile.id === existing.id
            if (!sameEmail || !sameMobile) {
                throw new ApiError(
                    409,
                    "This email or phone number is already registered with different details",
                )
            }
            if (existing.password) {
                throw new ApiError(
                    409,
                    "An account with these details already exists. Please sign in instead.",
                )
            }

            const [claimed] = await tx
                .update(customer)
                .set({
                    name: data.name,
                    address: data.address,
                    gender: data.gender,
                    password: await hashPassword(data.password),
                })
                .where(eq(customer.id, existing.id))
                .returning()
            return toCustomerProfile(claimed)
        }

        const [created] = await tx
            .insert(customer)
            .values({ ...data, password: await hashPassword(data.password) })
            .returning()
        return toCustomerProfile(created)
    })

const loginCustomer = async ({ email, password }) => {
    const [row] = await db
        .select()
        .from(customer)
        .where(eq(customer.email, email))
        .limit(1)

    if (!row || !row.password) {
        throw new ApiError(401, "Invalid email or password")
    }

    const matches = await bcrypt.compare(password, row.password)
    if (!matches) {
        throw new ApiError(401, "Invalid email or password")
    }

    if (row.status === "blocked") {
        throw new ApiError(403, "This account has been blocked. Please contact support.")
    }

    return toCustomerProfile(row)
}

const getCustomerById = async (id) => {
    const [row] = await db
        .select()
        .from(customer)
        .where(eq(customer.id, id))
        .limit(1)

    if (!row) {
        throw new ApiError(404, "Account not found")
    }

    return row
}

module.exports = {
    ApiError,
    BCRYPT_COST,
    toCustomerProfile,
    issueCustomerToken,
    registerCustomer,
    loginCustomer,
    getCustomerById,
}
