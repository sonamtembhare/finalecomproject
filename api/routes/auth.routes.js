const { Router } = require("express")
const {
    adminChangePassword,
    adminLogin,
    adminLogout,
    adminMe,
    customerRegister,
    customerLogin,
    customerLogout,
    customerMe,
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
    .post("/customer/signin", authLimiter, customerLogin)
    .post("/customer/signout", customerLogout)
    .get("/customer/me", requireCustomer, customerMe)

module.exports = router
