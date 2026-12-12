const { ValidationError, parseId } = require("./public.validator")

const CUSTOMER_STATUSES = ["active", "blocked"]

const PRODUCT_GENDERS = ["Male", "Female"]

// Field -> [min, max] character length. Values are trimmed and length-bounded
// so oversized or empty catalog data cannot be persisted (OWASP API3/API4).
const PRODUCT_TEXT_RULES = {
    name: [2, 200],
    size: [1, 20],
    color: [1, 30],
    category: [1, 60],
    material: [1, 60],
    brand: [1, 60],
}

const ORDER_STATUSES = [
    "placed",
    "confirmed",
    "processing",
    "shipped",
    "out-for-delivery",
    "delivered",
    "cancelled",
]

const ORDER_STATUS_LABELS = {
    placed: "Pending",
    confirmed: "Confirmed",
    processing: "Processing",
    shipped: "Shipped",
    "out-for-delivery": "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
}

// Existing order rows created before the admin panel use "placed" for a new
// order. These aliases keep older/alternate values readable without writing
// them back to the database.
const ORDER_STATUS_ALIASES = {
    pending: "placed",
    out_for_delivery: "out-for-delivery",
    outfordelivery: "out-for-delivery",
}

const ORDER_STATUS_FLOW = {
    placed: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["out-for-delivery"],
    "out-for-delivery": ["delivered"],
    delivered: [],
    cancelled: [],
}

const normalizeOrderStatus = (value) => {
    const status = typeof value === "string" ? value.trim().toLowerCase() : ""
    return ORDER_STATUS_ALIASES[status] ?? status
}

const getOrderStatusLabel = (status) => {
    const normalized = normalizeOrderStatus(status)
    return ORDER_STATUS_LABELS[normalized] ?? status ?? "Unknown"
}

const getAllowedOrderStatuses = (status) => {
    const normalized = normalizeOrderStatus(status)
    return (ORDER_STATUS_FLOW[normalized] ?? []).map((value) => ({
        value,
        label: ORDER_STATUS_LABELS[value],
    }))
}

const toBoundedInt = (value, fallback, min, max) => {
    if (value === undefined || value === null || value === "") {
        return fallback
    }

    const number = Number(value)
    if (!Number.isInteger(number) || number < min || number > max) {
        throw new ValidationError(`Value must be a whole number between ${min} and ${max}`)
    }
    return number
}

const parseSearch = (value) =>
    typeof value === "string" ? value.trim().slice(0, 100) : ""

const parseCustomerQuery = (query = {}) => {
    const search = parseSearch(query.search)
    const status = normalizeOrderStatus(query.status)

    if (status && !CUSTOMER_STATUSES.includes(status)) {
        throw new ValidationError("status must be active or blocked")
    }

    return {
        search,
        status,
        limit: toBoundedInt(query.limit, 20, 1, 100),
        offset: toBoundedInt(query.offset, 0, 0, 100000),
    }
}

const parseOrderQuery = (query = {}) => {
    const search = parseSearch(query.search)
    const status = normalizeOrderStatus(query.status)

    if (status && !ORDER_STATUSES.includes(status)) {
        throw new ValidationError("Select a valid order status")
    }

    return {
        search,
        status,
        limit: toBoundedInt(query.limit, 20, 1, 100),
        offset: toBoundedInt(query.offset, 0, 0, 100000),
    }
}

const parseCustomerStatus = (body = {}) => {
    const status = normalizeOrderStatus(body.status)
    if (!CUSTOMER_STATUSES.includes(status)) {
        throw new ValidationError("status must be active or blocked")
    }
    return status
}

const parseOrderStatus = (body = {}) => {
    const status = normalizeOrderStatus(body.status)
    if (!ORDER_STATUSES.includes(status)) {
        throw new ValidationError("Select a valid order status")
    }
    return status
}

const parseProductInput = (body = {}, { partial = false } = {}) => {
    const input = {}

    for (const [field, [min, max]] of Object.entries(PRODUCT_TEXT_RULES)) {
        const provided = body[field] !== undefined
        if (!provided) {
            if (partial) continue
            throw new ValidationError(`${field} is required`)
        }
        if (typeof body[field] !== "string") {
            throw new ValidationError(`${field} must be text`)
        }
        const value = body[field].trim()
        if (value.length < min || value.length > max) {
            throw new ValidationError(
                `${field} must be between ${min} and ${max} characters`,
            )
        }
        input[field] = value
    }

    if (body.gender !== undefined) {
        const genderInput = String(body.gender).trim().toLowerCase()
        const gender = PRODUCT_GENDERS.find(
            (option) => option.toLowerCase() === genderInput,
        )
        if (!gender) {
            throw new ValidationError("gender must be Male or Female")
        }
        input.gender = gender
    } else if (!partial) {
        throw new ValidationError("gender is required")
    }

    if (body.price !== undefined) {
        const price = Number(body.price)
        if (!Number.isInteger(price) || price < 1 || price > 10000000) {
            throw new ValidationError("price must be a whole number between 1 and 10000000")
        }
        input.price = price
    } else if (!partial) {
        throw new ValidationError("price is required")
    }

    if (body.stock !== undefined) {
        const stock = Number(body.stock)
        if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) {
            throw new ValidationError("stock must be a whole number between 0 and 1000000")
        }
        input.stock = stock
    } else if (!partial) {
        throw new ValidationError("stock is required")
    }

    return input
}

module.exports = {
    ValidationError,
    CUSTOMER_STATUSES,
    ORDER_STATUSES,
    ORDER_STATUS_LABELS,
    ORDER_STATUS_FLOW,
    PRODUCT_GENDERS,
    normalizeOrderStatus,
    getOrderStatusLabel,
    getAllowedOrderStatuses,
    parseId,
    parseCustomerQuery,
    parseOrderQuery,
    parseCustomerStatus,
    parseOrderStatus,
    parseProductInput,
}
