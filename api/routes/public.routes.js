const { Router } = require("express")
const {
    getHome,
    getProducts,
    getProduct,
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCart,
    createOrder,
    getOrder,
} = require("../controllers/public.controller")

const router = Router()
const { writeLimiter } = require("../middlewares/security")

router
    .get("/home", getHome)
    .get("/products", getProducts)
    .get("/products/:id", getProduct)
    .get("/cart", getCart)
    .post("/cart/items", writeLimiter, addCartItem)
    .patch("/cart/items/:id", writeLimiter, updateCartItem)
    .delete("/cart/items/:id", removeCartItem)
    .delete("/cart", clearCart)
    .post("/orders", writeLimiter, createOrder)
    .get("/orders/:id", getOrder)

module.exports = router
