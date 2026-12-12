const { eq } = require("drizzle-orm");
const db = require("../config/db");
const { admin } = require("../models");
const bcrypt = require("bcryptjs");
const config = require("../config");
const jwt = require("jsonwebtoken");
const authService = require("../services/auth.service");
const {
    ValidationError,
    parseRegister,
    parseLogin,
} = require("../validators/auth.validator");

const ADMIN_COOKIE = "token";
const CUSTOMER_COOKIE = "customer_token";
const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 1000; // 1 hour

const baseCookieOptions = () => ({
    httpOnly: true,
    secure: config.isProduction,
    sameSite: config.isProduction ? "none" : "lax",
    path: "/",
});

const sendError = (res, error, fallbackMessage) => {
    if (error instanceof ValidationError || error instanceof authService.ApiError) {
        return res.status(error.statusCode).json({ message: error.message });
    }
    console.error(error);
    return res.status(500).json({ message: fallbackMessage });
};

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(401).json({ message: "invalid credentials" });
        }

        // select * from admin email=email
        const [result] = await db
            .select()
            .from(admin)
            .where(eq(admin.email, email.trim().toLowerCase()))
        if (!result) {
            return res.status(401).json({ message: "invalid credentials" });
        }
        const verify = await bcrypt.compare(password, result.password);
        if (!verify) {
            return res.status(401).json({ message: "invalid credentials" });
        }
        // crate token
        const token = jwt.sign({ id: result.id, role: "admin" }, config.JWT_SECRET, {
            expiresIn: config.ADMIN_TOKEN_TTL,
        });
        // send cookie
        res.cookie(ADMIN_COOKIE, token, {
            ...baseCookieOptions(),
            maxAge: ADMIN_COOKIE_MAX_AGE,
        });
        return res.status(200).json({
            message: "adminLogin success",
            result: {
                id: result.id,
                name: result.name,
                email: result.email,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to adminLogin",
        });
    }
};

const adminLogout = async (req, res) => {
    try {
        res.clearCookie(ADMIN_COOKIE, baseCookieOptions());
        return res.status(200).json({
            message: "adminLogout success",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to adminLogout",
        });
    }
};

const adminMe = async (req, res) => {
    try {
        return res.status(200).json({
            message: "adminMe success",
            result: req.admin,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to adminMe",
        });
    }
};

const adminChangePassword = async (req, res) => {
    try {
        return res.status(200).json({
            message: "adminChangePassword success",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to adminChangePassword",
        });
    }
};

const setCustomerSession = (res, profile) => {
    const token = authService.issueCustomerToken(profile.id);
    res.cookie(CUSTOMER_COOKIE, token, {
        ...baseCookieOptions(),
        maxAge: config.CUSTOMER_TOKEN_TTL_MS,
    });
};

const customerRegister = async (req, res) => {
    try {
        const data = parseRegister(req.body);
        const profile = await authService.registerCustomer(data);
        setCustomerSession(res, profile);
        return res.status(201).json({
            message: "customerRegister success",
            result: profile,
        });
    } catch (error) {
        return sendError(res, error, "unable to customerRegister");
    }
};

const customerLogin = async (req, res) => {
    try {
        const credentials = parseLogin(req.body);
        const profile = await authService.loginCustomer(credentials);
        setCustomerSession(res, profile);
        return res.status(200).json({
            message: "customerLogin success",
            result: profile,
        });
    } catch (error) {
        return sendError(res, error, "unable to customerLogin");
    }
};

const customerLogout = async (req, res) => {
    try {
        res.clearCookie(CUSTOMER_COOKIE, baseCookieOptions());
        return res.status(200).json({
            message: "customerLogout success",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to customerLogout",
        });
    }
};

const customerMe = async (req, res) => {
    try {
        return res.status(200).json({
            message: "customerMe success",
            result: req.customer,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "unable to customerMe",
        });
    }
};

module.exports = {
    adminLogin,
    adminLogout,
    adminMe,
    adminChangePassword,
    customerRegister,
    customerLogin,
    customerLogout,
    customerMe,
};
