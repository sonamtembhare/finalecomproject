const { Router } = require("express")
const {
    addProduct,
    getProduct,
    updateProduct,
    deleteProduct,
    getCustomers,
    getCustomer,
    updateCustomerStatus,
    getOrders,
    getOrder,
    updateOrderStatus,
    getStats,
} = require("../controllers/admin.controller")
const { requireAdmin } = require("../middlewares/auth.middleware")
const { writeLimiter } = require("../middlewares/security")
const upload = require("../utils/upload")
const router = Router()

router.use(requireAdmin)

router

    .get("/stats", getStats)
    .post("/product", writeLimiter, upload, addProduct)
    .get("/product", getProduct)
    .put("/product/:id", writeLimiter, upload, updateProduct)
    .delete("/product/:id", deleteProduct)
    .get("/customers", getCustomers)
    .get("/customers/:id", getCustomer)
    .patch("/customers/:id/status", updateCustomerStatus)
    .get("/orders", getOrders)
    .get("/orders/:id", getOrder)
    .patch("/orders/:id/status", updateOrderStatus)
module.exports = router
