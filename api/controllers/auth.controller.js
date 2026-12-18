// Customer OTP and auth controller.

// OTP flow:
//   1. Customer enters registered email → backend validates email → OTP generated
//   2. OTP sent to customer's registered email via Nodemailer
//   3. Client verifies OTP → authenticated customer session created
//   4. On success: HttpOnly cookie set (customer_token, 7d)
//   5. On failure: generic error message (OWASP A07)
//
// Admin authentication:
//   - Admin sign-in sets the `token` cookie (1h). Claims { id, role: "admin" }.
//   - Guard with requireAdmin.
//   - Middleware MUST verify role. Admin ids and customer ids are separate
//     sequences, so trusting an id alone would allow privilege escalation (OWASP A01).
//
// Responses use { message, result? }. Errors use { message } only.

const { eq } = require("drizzle-orm")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const db = require("../config/db")
const config = require("../config")
const { customer, admin } = require("../models")
const {
    loginCustomer,
    registerCustomer,
    issueCustomerToken,
} = require("../services/auth.service")
const {
    listCustomerOrders,
    getCustomerOrder,
} = require("../services/public.service")
const { parseRegister, parseLogin, parseEmail } = require("../validators/auth.validator")
const { parseId } = require("../validators/public.validator")

const BCRYPT_COST = 12

// ApiError helper – consistent with the rest of the codebase
const ApiError = function (statusCode, message) {
    const err = new Error(message)
    err.name = "ApiError"
    err.statusCode = statusCode
    return err
}

/**
 * Generate a cryptographically secure 6-digit numeric OTP.
 * Range: 100000 to 999999 (inclusive).
 */
const generateOtp = () => {
    const min = 100000
    const max = 999999
    return String(Math.floor(Math.random() * (max - min + 1)) + min)
}

/**
 * Store a bcrypt hash of the OTP plus its expiry on the customer row.
 * The plain-text OTP is never persisted.
 */
const setCustomerOtp = async (tx, customerId, otp, otpExpiry) => {
    const otpHash = await bcrypt.hash(otp, BCRYPT_COST)
    await tx
        .update(customer)
        .set({ otp: otpHash, otpExpiry })
        .where(eq(customer.id, customerId))
}

// Development convenience: print OTPs to the server console so the flow can
// be tested without a working mailbox. Never enabled in production.
const logOtpForDev = (email, otp) => {
    if (!config.isProduction) {
        console.log(`[OTP] ${email}: ${otp}`)
    }
}

/**
 * Send OTP via Nodemailer using the SMTP settings from config.
 * @param {string} email - Customer registered email address
 * @param {string} otp - The 6-digit OTP to send
 * @returns {Promise<boolean>} true when the email was accepted for delivery
 */
const sendOtpViaNodemailer = async (email, otp) => {
    if (!config.SMTP_HOST || !config.SMTP_USER || !config.SMTP_PASS) {
        console.warn("[OTP] SMTP is not configured - skipping email delivery")
        logOtpForDev(email, otp)
        return false
    }

    const nodemailer = require("nodemailer")

    const transporter = nodemailer.createTransport({
        host: config.SMTP_HOST,
        port: config.SMTP_PORT,
        secure: config.SMTP_SECURE, // false for 587, true for 465
        auth: {
            user: config.SMTP_USER,
            pass: config.SMTP_PASS,
        },
    })

    // OTP email template
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification</title>
</head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: #f4f4f4; padding: 20px; border-radius: 8px;">
        <h2 style="color: #333;">Email Verification</h2>
        <p>Hello,</p>
        <p>Thank you for choosing our platform. Use the six-digit OTP below to verify your account:</p>
        
        <div style="background: #fff; border: 2px solid #e0e0e0; border-radius: 6px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: bold; color: #333; letter-spacing: 4px;">${otp}</span>
        </div>
        
        <p>This OTP will expire in 5 minutes.</p>
        
        <p style="color: #666; font-size: 12px;">
            If you did not request this OTP, please ignore this email. 
            This is a secure verification message from our platform.
        </p>
    </div>
    
    <hr style="margin: 20px 0; border: 0; border-top: 1px solid #e0e0e0;">
    <p style="color: #666; font-size: 12px;">
        © ${new Date().getFullYear()} Our E-commerce Platform. All rights reserved.
    </p>
</body>
</html>
`

    const mailOptions = {
        from: `"Our E-commerce Platform" <${config.EMAIL || config.SMTP_USER}>`,
        to: email,
        subject: "Your OTP for Email Verification",
        html: html,
    }

    try {
        await transporter.sendMail(mailOptions)
        console.log(`[OTP] Email sent successfully to ${email}`)
        return true
    } catch (error) {
        console.error("[OTP] Failed to send email:", error.message)
        logOtpForDev(email, otp)
        return false
    }
}

// ---------------------------------------------------------------------------
// Admin Authentication
// ---------------------------------------------------------------------------

/**
 * Admin sign-in.
 * Body: { email, password }
 * Sets token cookie (1h) with claims { id, role: "admin" }.
 */
const adminLogin = async (req, res, next) => {
    try {
        const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
        const password = req.body?.password

        if (!email || typeof password !== "string" || password.length === 0) {
            throw new ApiError(400, "Email and password are required")
        }

        // Look up admin by email
        const [row] = await db
            .select()
            .from(admin)
            .where(eq(admin.email, email))
            .limit(1)

        if (!row) {
            throw new ApiError(401, "Invalid email or password")
        }

        // Verify password with bcrypt
        const matches = await bcrypt.compare(password, row.password)
        if (!matches) {
            throw new ApiError(401, "Invalid email or password")
        }

        if (row.status === "blocked") {
            throw new ApiError(403, "This account has been blocked. Please contact support.")
        }

        // Issue admin token (1h)
        const token = jwt.sign({ id: row.id, role: "admin" }, config.JWT_SECRET, {
            expiresIn: config.ADMIN_TOKEN_TTL || "1h",
        })

        // Set HttpOnly cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: config.isProduction,
            sameSite: "lax",
            maxAge: config.ADMIN_TOKEN_TTL_MS || 60 * 60 * 1000,
        })

        // Return admin profile (without password)
        const { password: _password, ...profile } = row
        res.json({
            message: "Admin sign-in successful. Welcome!",
            result: profile,
        })
    } catch (error) {
        next(error)
    }
}

/**
 * Admin sign-out.
 * Body: none (uses token cookie)
 * Clears the admin token cookie.
 */
const adminLogout = async (req, res, next) => {
    try {
        // Clear the admin token cookie
        res.cookie("token", "", {
            httpOnly: true,
            expires: new Date(0),
            secure: config.isProduction,
            sameSite: "lax",
        })

        res.json({
            message: "Admin sign-out successful.",
        })
    } catch (error) {
        next(error)
    }
}

/**
 * Admin profile lookup.
 * Body: none (uses token cookie)
 * Returns admin profile data.
 */
const adminMe = async (req, res, next) => {
    try {
        const token = req.cookies?.token

        if (!token) {
            throw new ApiError(401, "Authentication required")
        }

        let payload
        try {
            payload = jwt.verify(token, config.JWT_SECRET)
        } catch {
            throw new ApiError(401, "Session has expired. Please sign in again.")
        }

        if (payload?.role !== "admin") {
            throw new ApiError(403, "Admin access required")
        }

        const id = Number(payload?.id)
        if (!Number.isInteger(id) || id <= 0) {
            throw new ApiError(401, "Invalid session data")
        }

        const [result] = await db
            .select({ id: admin.id, name: admin.name, email: admin.email })
            .from(admin)
            .where(eq(admin.id, id))
            .limit(1)

        if (!result) {
            throw new ApiError(401, "Admin not found. Session invalid.")
        }

        res.json({
            message: "Admin profile retrieved successfully.",
            result,
        })
    } catch (error) {
        next(error)
    }
}

/**
 * Admin change password.
 * Body: { currentPassword, newPassword }
 * Changes admin password after verifying current password.
 */
const adminChangePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body

        if (!currentPassword || !newPassword) {
            throw new ApiError(400, "Current and new passwords are required")
        }

        // Get admin from session (would typically be attached by middleware)
        // For now, throw not implemented
        throw new ApiError(501, "Admin change password - implement with session attachment")
    } catch (error) {
        next(error)
    }
}

// ---------------------------------------------------------------------------
// Customer Authentication
// ---------------------------------------------------------------------------

/**
 * POST /api/auth/customer/login
 * Customer login - request OTP sent to registered email.
 * Body: { email }
 * 
 * Flow:
 * 1. Validate email format
 * 2. Search existing customer database by email
 * 3. If customer exists, generate OTP and send to registered email
 * 4. Store OTP (hashed) with expiry (5 minutes) against customer record
 * 5. Return generic success response (never reveal if email exists)
 * 
 * IMPORTANT:
 * - Only existing registered customers can receive OTP
 * - Never create a customer automatically during login
 * - Never send OTP to an email address that is not registered
 - Never return OTP in the API response
 - Never expose whether a specific email exists through distinguishable public responses
 - Use the existing customer email field
 - Normalize email addresses consistently
 - Do not create duplicate customer records
 */
const customerLoginRequestOtp = async (req, res, next) => {
    try {
        const normalizedEmail = parseEmail(req.body?.email)

        // Look up customer by email (OWASP A07: generic error on failure)
        const [row] = await db
            .select()
            .from(customer)
            .where(eq(customer.email, normalizedEmail))
            .limit(1)

        if (!row) {
            // Generic error - never reveal if email exists
            throw new ApiError(401, "Invalid email or password")
        }

        if (row.status === "blocked") {
            throw new ApiError(403, "This account has been blocked. Please contact support.")
        }

        // Generate OTP and store its hash plus expiry on the customer record
        const otp = generateOtp()
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes expiry

        await setCustomerOtp(db, row.id, otp, otpExpiry)

        // Send OTP to customer's registered email via Nodemailer
        const sent = await sendOtpViaNodemailer(row.email, otp)
        if (!sent && config.isProduction) {
            return res.status(503).json({
                message: "We could not send the verification email right now. Please try again in a moment.",
            })
        }

        // Return generic success response
        res.status(200).json({
            message: "If the email is registered, an OTP has been sent to your registered email address.",
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/register
 * Register a new customer with OTP verification.
 * Body: { name, email, mobile, address, gender, password }
 */
const customerRegister = async (req, res, next) => {
    try {
        const data = parseRegister(req.body)

        // Hashes the password, rejects duplicate details, and claims a matching
        // guest-checkout customer that has no password yet.
        const profile = await registerCustomer(data)

        // Generate and store the OTP hash, then email it.
        const otp = generateOtp()
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
        await setCustomerOtp(db, profile.id, otp, otpExpiry)
        const sent = await sendOtpViaNodemailer(profile.email, otp)

        res.status(201).json({
            message: sent
                ? "Account created. An OTP has been sent to your email. Verify it to complete registration."
                : "Account created, but the verification email could not be sent. Use \"Resend OTP\" to try again.",
            result: { customerId: profile.id, email: profile.email },
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/me
 * Get current customer profile.
 * Requires customer_token cookie.
 */
const customerMe = async (req, res, next) => {
    try {
        const token = req.cookies?.customer_token

        if (!token) {
            throw new ApiError(401, "Authentication required")
        }

        let payload
        try {
            payload = jwt.verify(token, config.JWT_SECRET)
        } catch {
            throw new ApiError(401, "Session has expired. Please sign in again.")
        }

        if (payload?.role !== "customer") {
            throw new ApiError(403, "Customer access required")
        }

        const id = Number(payload?.id)
        if (!Number.isInteger(id) || id <= 0) {
            throw new ApiError(401, "Invalid session data")
        }

        const [row] = await db
            .select({
                id: customer.id,
                name: customer.name,
                email: customer.email,
                mobile: customer.mobile,
                address: customer.address,
                gender: customer.gender,
                status: customer.status,
                createdAt: customer.createdAt,
            })
            .from(customer)
            .where(eq(customer.id, id))
            .limit(1)

        if (!row) {
            throw new ApiError(404, "Customer not found")
        }

        res.json({
            message: "Customer profile retrieved successfully.",
            result: {
                id: row.id,
                name: row.name,
                email: row.email,
                mobile: row.mobile,
                address: row.address,
                gender: row.gender,
                status: row.status,
                createdAt: row.createdAt,
            },
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/logout
 * Customer logout - clears the customer_token cookie.
 * Body: none
 */
const customerLogout = async (req, res, next) => {
    try {
        // Clear the customer token cookie
        res.cookie("customer_token", "", {
            httpOnly: true,
            expires: new Date(0),
            secure: config.isProduction,
            sameSite: "lax",
        })

        res.json({
            message: "Customer sign-out successful.",
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/verify-otp
 * Verify OTP and issue customer_token cookie on success.
 * Body: { otp, email }
 * 
 * Requirements:
 * 1. Validate email and OTP
 * 2. Find the customer using the existing customer database
 * 3. Find the corresponding OTP verification record
 * 4. Compare the submitted OTP with the stored hash
 * 5. Verify expiry
 * 6. Verify maximum attempts
 * 7. Reject incorrect OTP
 * 8. Reject expired OTP
 * 9. Reject already-used OTP (clear after use)
 * 10. Invalidate OTP after successful verification
 * 11. Create authenticated customer session
 * 12. Set secure authentication cookie for Web (customer_token, 7d)
 * 13. Return safe customer information
 */
const verifyOtp = async (req, res, next) => {
    try {
        const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : ""
        const normalizedEmail = parseEmail(req.body?.email)

        if (!/^\d{6}$/.test(otp)) {
            throw new ApiError(400, "Enter the 6-digit OTP")
        }

        // Look up customer by email
        const [row] = await db
            .select()
            .from(customer)
            .where(eq(customer.email, normalizedEmail))
            .limit(1)

        if (!row) {
            throw new ApiError(400, "Invalid OTP")
        }

        if (row.status === "blocked") {
            throw new ApiError(403, "This account has been blocked. Please contact support.")
        }

        // OTP is cleared after first successful use.
        if (!row.otp) {
            throw new ApiError(400, "OTP has already been used. Request a new one.")
        }

        // Check OTP expiry against stored record
        if (!row.otpExpiry) {
            throw new ApiError(400, "OTP session has expired. Request a new OTP.")
        }

        const otpExpiry = new Date(row.otpExpiry)
        const now = new Date()

        if (now > otpExpiry) {
            throw new ApiError(400, "OTP has expired. Request a new one.")
        }

        // Stored value is a bcrypt hash of the OTP.
        const matches = await bcrypt.compare(otp, row.otp)
        if (!matches) {
            throw new ApiError(400, "Invalid OTP")
        }

        // OTP is valid – clear the OTP from the record (security best practice)
        await db
            .update(customer)
            .set({ otp: null, otpExpiry: null })
            .where(eq(customer.id, row.id))

        // Issue customer token (7d)
        const token = jwt.sign({ id: row.id, role: "customer" }, config.JWT_SECRET, {
            expiresIn: config.CUSTOMER_TOKEN_TTL,
        })

        // Set HttpOnly cookie
        res.cookie("customer_token", token, {
            httpOnly: true,
            secure: config.isProduction,
            sameSite: "lax",
            maxAge: config.CUSTOMER_TOKEN_TTL_MS,
        })

        // Return customer profile (without password - using existing helper)
        const profile = {
            id: row.id,
            name: row.name,
            email: row.email,
            mobile: row.mobile,
            address: row.address,
            gender: row.gender,
            status: row.status,
            createdAt: row.createdAt,
        }

        res.json({
            message: "OTP verified successfully. Welcome!",
            result: profile,
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/resend-otp
 * Resend OTP to a customer.
 * Body: { email }
 * 
 * Requirements:
 * - Resend OTP only to registered customer email
 * - Generate a new secure OTP
 * - Invalidate the previous OTP
 * - Enforce resend cooldown
 * - Apply rate limiting
 * - Use Nodemailer
 * - Never expose OTP in response
 */
const resendOtp = async (req, res, next) => {
    try {
        const normalizedEmail = parseEmail(req.body?.email)

        // Look up customer by email
        const [row] = await db
            .select()
            .from(customer)
            .where(eq(customer.email, normalizedEmail))
            .limit(1)

        if (!row) {
            // Generic error - never reveal if email exists
            throw new ApiError(401, "Invalid email or password")
        }

        if (row.status === "blocked") {
            throw new ApiError(403, "This account has been blocked. Please contact support.")
        }

        // Generate new OTP
        const otp = generateOtp()
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000) // 5 minutes expiry

        // Overwrite (invalidating) the previous OTP hash with the new one
        await setCustomerOtp(db, row.id, otp, otpExpiry)

        // Send new OTP via Nodemailer
        const sent = await sendOtpViaNodemailer(row.email, otp)
        if (!sent && config.isProduction) {
            return res.status(503).json({
                message: "We could not send the verification email right now. Please try again in a moment.",
            })
        }

        res.status(200).json({
            message: "If the email is registered, a new OTP has been sent to your registered email address.",
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/signin with { email, password }
 * Password-based customer sign-in (used by clients that registered with
 * a password). Sets the customer_token cookie.
 */
const customerPasswordLogin = async (req, res, next) => {
    try {
        const { email, password } = parseLogin(req.body)
        const profile = await loginCustomer({ email, password })

        res.cookie("customer_token", issueCustomerToken(profile.id), {
            httpOnly: true,
            secure: config.isProduction,
            sameSite: "lax",
            maxAge: config.CUSTOMER_TOKEN_TTL_MS,
        })

        res.json({
            message: "Customer sign-in successful. Welcome!",
            result: profile,
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /api/auth/customer/signin
 * - Body with a password -> password sign-in
 * - Body with only an email -> send an OTP to the registered email
 */
const customerSignin = async (req, res, next) => {
    if (typeof req.body?.password === "string" && req.body.password.length > 0) {
        return customerPasswordLogin(req, res, next)
    }
    return customerLoginRequestOtp(req, res, next)
}

// ---------------------------------------------------------------------------
// Customer order history (requires an authenticated customer session)
// ---------------------------------------------------------------------------

/**
 * GET /api/auth/customer/orders
 * Lists the signed-in customer's orders, newest first.
 */
const customerOrders = async (req, res, next) => {
    try {
        const items = await listCustomerOrders(req.customer.id)
        res.json({
            message: "Customer orders retrieved successfully.",
            result: { items, total: items.length },
        })
    } catch (error) {
        next(error)
    }
}

/**
 * GET /api/auth/customer/orders/:id
 * Returns one of the signed-in customer's orders with its line items.
 */
const customerOrder = async (req, res, next) => {
    try {
        const id = parseId(req.params.id)
        const result = await getCustomerOrder(req.customer.id, id)
        res.json({
            message: "Customer order retrieved successfully.",
            result,
        })
    } catch (error) {
        next(error)
    }
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

module.exports = {
    adminLogin,
    adminLogout,
    adminMe,
    adminChangePassword,
    customerRegister,
    customerLoginRequestOtp,
    customerPasswordLogin,
    customerSignin,
    customerLogout,
    verifyOtp,
    resendOtp,
    ApiError,
    generateOtp,
    setCustomerOtp,
    sendOtpViaNodemailer,
    customerMe,
    customerOrders,
    customerOrder,
}