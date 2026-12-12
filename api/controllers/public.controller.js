const service = require("../services/public.service")
const {
    ValidationError,
    parseId,
    parseCartItem,
    parseCartQuantity,
    parseProductQuery,
    parseCustomer,
} = require("../validators/public.validator")

const sendError = (res, error, fallbackMessage) => {
    if (error instanceof ValidationError || error instanceof service.ApiError) {
        return res.status(error.statusCode).json({ message: error.message })
    }
    console.error(error)
    return res.status(500).json({ message: fallbackMessage })
}

const getHome = async (req, res) => {
    try {
        const result = await service.getHome()
        return res.status(200).json({
            message: "getHome success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to getHome")
    }
}

const getProducts = async (req, res) => {
    try {
        const result = await service.getProducts(parseProductQuery(req.query))
        return res.status(200).json({
            message: "getProducts success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to getProducts")
    }
}

const getProduct = async (req, res) => {
    try {
        const result = await service.getProduct(parseId(req.params.id))
        return res.status(200).json({
            message: "getProduct success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to getProduct")
    }
}

const getCart = async (req, res) => {
    try {
        const result = await service.getCart(service.readCartItems(req))
        return res.status(200).json({
            message: "getCart success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to getCart")
    }
}

const addCartItem = async (req, res) => {
    try {
        const { productId, qty } = parseCartItem(req.body)
        const items = service.readCartItems(req)
        const nextItems = await service.addCartItem(items, productId, qty)
        service.writeCartItems(res, nextItems)
        const result = await service.getCart(nextItems)
        return res.status(200).json({
            message: "addCartItem success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to addCartItem")
    }
}

const updateCartItem = async (req, res) => {
    try {
        const productId = parseId(req.params.id)
        const { qty } = parseCartQuantity(req.body)
        const items = service.readCartItems(req)
        const nextItems = await service.updateCartItem(items, productId, qty)
        service.writeCartItems(res, nextItems)
        const result = await service.getCart(nextItems)
        return res.status(200).json({
            message: "updateCartItem success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to updateCartItem")
    }
}

const removeCartItem = async (req, res) => {
    try {
        const productId = parseId(req.params.id)
        const nextItems = service.removeCartItem(
            service.readCartItems(req),
            productId,
        )
        service.writeCartItems(res, nextItems)
        const result = await service.getCart(nextItems)
        return res.status(200).json({
            message: "removeCartItem success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to removeCartItem")
    }
}

const clearCart = async (req, res) => {
    try {
        service.clearCart(res)
        const result = await service.getCart([])
        return res.status(200).json({
            message: "clearCart success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to clearCart")
    }
}

const createOrder = async (req, res) => {
    try {
        const customerData = parseCustomer(req.body)
        const items = service.readCartItems(req)
        const idempotencyKey =
            typeof req.get("Idempotency-Key") === "string"
                ? req.get("Idempotency-Key").slice(0, 100)
                : ""
        const { result, orderIds } = await service.createOrder({
            items,
            customer: customerData,
            idempotencyKey,
        })
        service.clearCart(res)
        service.addOrderAccessGroup(req, res, orderIds)
        return res.status(201).json({
            message: "createOrder success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to createOrder")
    }
}

const getOrder = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        const result = await service.getOrder(
            id,
            service.readOrderAccessGroups(req),
        )
        return res.status(200).json({
            message: "getOrder success",
            result,
        })
    } catch (error) {
        return sendError(res, error, "unable to getOrder")
    }
}

module.exports = {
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
}
