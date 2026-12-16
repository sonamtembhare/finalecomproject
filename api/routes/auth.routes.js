const { Router } = require("express")
const {
    adminChangePassword,
    adminLogin,
    adminLogout,
    adminMe,
    customerRegister,
    customerLoginRequestOtp,
    customerSignin,
    customerLogout,
    customerMe,
    customerOrders,
    customerOrder,
    verifyOtp,
    resendOtp,
} = require("../controllers/auth.controller")
const { requireAdmin, requireCustomer } = require("../middlewares/auth.middleware")
const { authLimiter } = require("../middlewares/security")
const router = Router()

router
    // Admin (store staff) session
    .post("/admin/signin", authLimiter, adminLogin)
    .post("/admin/signout", adminLogout)
    .get("/admin/me", requireAdmin, adminMe)
    .post("/admin/change-password", requireAdmin, adminChangePassword)
    // Customer session
    .post("/customer/register", authLimiter, customerRegister)
    .post("/customer/verify-otp", verifyOtp)
    .post("/customer/resend-otp", authLimiter, resendOtp)
    // Alias used by the web and mobile OTP login screens.
    .post("/customer/login", authLimiter, customerLoginRequestOtp)
    .post("/customer/signin", authLimiter, customerSignin)
    .post("/customer/signout", customerLogout)
    .get("/customer/me", requireCustomer, customerMe)
    .get("/customer/orders", requireCustomer, customerOrders)
    .get("/customer/orders/:id", requireCustomer, customerOrder)

module.exports = router
