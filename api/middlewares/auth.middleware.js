const jwt = require("jsonwebtoken")
const { eq } = require("drizzle-orm")
const db = require("../config/db")
const config = require("../config")
const { admin, customer } = require("../models")

const ADMIN_COOKIE = "token"
const CUSTOMER_COOKIE = "customer_token"

const unauthorized = (res, message = "Authentication required") =>
    res.status(401).json({ message })

// Admin sessions are additionally tagged with role "admin" at sign-in. Checking
// the role prevents a customer token from being replayed against admin routes
// (OWASP A01: Broken Access Control).
const requireAdmin = async (req, res, next) => {
    try {
        const token = req.cookies?.[ADMIN_COOKIE]
        if (!token) {
            return unauthorized(res)
        }

        let payload
        try {
            payload = jwt.verify(token, config.JWT_SECRET)
        } catch {
            return res.status(401).json({
                message: "Your session has expired. Please sign in again.",
            })
        }

        if (payload?.role !== "admin") {
            return unauthorized(res)
        }

        const id = Number(payload?.id)
        if (!Number.isInteger(id) || id <= 0) {
            return unauthorized(res)
        }

        const [result] = await db
            .select({ id: admin.id, name: admin.name, email: admin.email })
            .from(admin)
            .where(eq(admin.id, id))
            .limit(1)

        if (!result) {
            return unauthorized(res)
        }

        req.admin = result
        return next()
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Unable to verify authentication" })
    }
}

const requireCustomer = async (req, res, next) => {
    try {
        const token = req.cookies?.[CUSTOMER_COOKIE]
        if (!token) {
            return unauthorized(res)
        }

        let payload
        try {
            payload = jwt.verify(token, config.JWT_SECRET)
        } catch {
            return res.status(401).json({
                message: "Your session has expired. Please sign in again.",
            })
        }

        if (payload?.role !== "customer") {
            return unauthorized(res)
        }

        const id = Number(payload?.id)
        if (!Number.isInteger(id) || id <= 0) {
            return unauthorized(res)
        }

        const [result] = await db
            .select({
                id: customer.id,
                name: customer.name,
                email: customer.email,
                mobile: customer.mobile,
                address: customer.address,
                gender: customer.gender,
                status: customer.status,
            })
            .from(customer)
            .where(eq(customer.id, id))
            .limit(1)

        if (!result) {
            return unauthorized(res)
        }
        if (result.status === "blocked") {
            return res
                .status(403)
                .json({ message: "This account has been blocked. Please contact support." })
        }

        req.customer = result
        return next()
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Unable to verify authentication" })
    }
}

module.exports = { requireAdmin, requireCustomer }
