const { eq } = require("drizzle-orm");
const db = require("../config/db");
const { product } = require("../models");
const cloud = require("./../utils/cloud")
const adminService = require("../services/admin.service")
const { ValidationError, parseId, parseCustomerQuery, parseOrderQuery, parseCustomerStatus, parseOrderStatus, parseProductInput } = require("../validators/admin.validator")

const sendError = (res, error, fallbackMessage) => {
    if (error instanceof ValidationError || error instanceof adminService.ApiError) {
        return res.status(error.statusCode).json({ message: error.message })
    }
    console.error(error)
    return res.status(500).json({ message: fallbackMessage })
}
const addProduct = async (req, res) => {
    try {
        const input = parseProductInput(req.body)

        if (!req.file) {
            return res.status(400).json({ message: "image required" })
        }
        // UPLOAD TO CLOUDINARY
        const { secure_url } = await cloud.uploader.upload(req.file.path)

        // insert into product values(....)
        await db.insert(product).values({ ...input, images: secure_url })

        return res.status(200).json({
            message: "addProduct success",
        });
    } catch (error) {
        return sendError(res, error, "unable to addProduct")
    }
};
const getProduct = async (req, res) => {
    try {
        // select * from product;
        const result = await db.select().from(product)
        return res.status(200).json({
            message: "getProduct success",
            result
        });
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "unable to getProduct"
        });
    }
};
const updateProduct = async (req, res) => {
    try {
        const input = parseProductInput(req.body, { partial: true })

        // UPLOAD TO CLOUDINARY
        if (req.file) {
            const { secure_url } = await cloud.uploader.upload(req.file.path)
            input.images = secure_url
        }

        if (Object.keys(input).length === 0) {
            return res.status(400).json({ message: "No product fields to update" })
        }

        // insert into product values(....)
        const { id } = req.params
        await db.update(product).set(input).where(eq(product.id, id))

        return res.status(200).json({
            message: "updateProduct success",
        });
    } catch (error) {
        return sendError(res, error, "unable to updateProduct")
    }
};
const deleteProduct = async (req, res) => {
    try {

        const { id } = req.params
        await db.delete(product).where(eq(product.id, id))
        return res.status(200).json({
            message: "deleteProduct success",
        });
    } catch (error) {
        console.error(error)
        return res.status(500).json({
            message: "unable to deleteProduct"
        });
    }
};

const getCustomers = async (req, res) => {
    try {
        const result = await adminService.listCustomers(parseCustomerQuery(req.query))
        return res.status(200).json({
            message: "getCustomers success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to getCustomers")
    }
};

const getCustomer = async (req, res) => {
    try {
        const result = await adminService.getCustomerById(parseId(req.params.id))
        return res.status(200).json({
            message: "getCustomer success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to getCustomer")
    }
};

const updateCustomerStatus = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        const status = parseCustomerStatus(req.body)
        const result = await adminService.updateCustomerStatus(id, status)
        return res.status(200).json({
            message: "updateCustomerStatus success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to updateCustomerStatus")
    }
};

const getOrders = async (req, res) => {
    try {
        const result = await adminService.listOrders(parseOrderQuery(req.query))
        return res.status(200).json({
            message: "getOrders success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to getOrders")
    }
};

const getOrder = async (req, res) => {
    try {
        const result = await adminService.getOrderById(parseId(req.params.id))
        return res.status(200).json({
            message: "getOrder success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to getOrder")
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        const status = parseOrderStatus(req.body)
        const result = await adminService.updateOrderStatus(id, status)
        return res.status(200).json({
            message: "updateOrderStatus success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to updateOrderStatus")
    }
};

const getStats = async (req, res) => {
    try {
        const result = await adminService.getStats()
        return res.status(200).json({
            message: "getStats success",
            result,
        });
    } catch (error) {
        return sendError(res, error, "unable to getStats")
    }
};

module.exports = {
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
};