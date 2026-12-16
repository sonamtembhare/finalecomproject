const {
    and,
    asc,
    desc,
    eq,
    gt,
    gte,
    ilike,
    inArray,
    ne,
    or,
    sql,
} = require("drizzle-orm")
const jwt = require("jsonwebtoken")
const db = require("../config/db")
const config = require("../config")
const { customer, order, product } = require("../models")
const {
    normalizeOrderStatus,
    getOrderStatusLabel,
} = require("../validators/admin.validator")

const CART_COOKIE = "ecom_cart"
const ORDER_ACCESS_COOKIE = "ecom_order_access"
const CART_TTL_MS = 7 * 24 * 60 * 60 * 1000
const ORDER_ACCESS_TTL_MS = 7 * 24 * 60 * 60 * 1000
const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000
const MAX_CART_ITEMS = 50
const MAX_ORDER_GROUPS = 20

// The store only supports cash on delivery; mirrors the admin order view.
const PAYMENT_METHOD = "Cash on Delivery"
const PAYMENT_STATUS = "Unpaid"
const toOrderNumber = (orderId) => `ORD-${String(orderId).padStart(6, "0")}`

class ApiError extends Error {
    constructor(statusCode, message) {
        super(message)
        this.name = "ApiError"
        this.statusCode = statusCode
    }
}

const idempotencyCache = new Map()

const baseCookieOptions = () => ({
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: config.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
})

const readCartItems = (req) => {
    const token = req.cookies?.[CART_COOKIE]
    if (!token) {
        return []
    }

    try {
        const payload = jwt.verify(token, config.JWT_SECRET)
        if (!Array.isArray(payload.items)) {
            return []
        }
        return payload.items
            .filter(
                (item) =>
                    Number.isInteger(item.productId) &&
                    item.productId > 0 &&
                    Number.isInteger(item.qty) &&
                    item.qty > 0,
            )
            .slice(0, MAX_CART_ITEMS)
    } catch {
        return []
    }
}

const writeCartItems = (res, items) => {
    if (!items.length) {
        res.clearCookie(CART_COOKIE, baseCookieOptions())
        return
    }

    const token = jwt.sign({ items }, config.JWT_SECRET, { expiresIn: "7d" })
    res.cookie(CART_COOKIE, token, {
        ...baseCookieOptions(),
        maxAge: CART_TTL_MS,
    })
}

const clearCart = (res) => {
    res.clearCookie(CART_COOKIE, baseCookieOptions())
}

const readOrderAccessGroups = (req) => {
    const token = req.cookies?.[ORDER_ACCESS_COOKIE]
    if (!token) {
        return []
    }

    try {
        const payload = jwt.verify(token, config.JWT_SECRET)
        if (!Array.isArray(payload.groups)) {
            return []
        }
        return payload.groups
            .filter(
                (group) =>
                    Array.isArray(group) &&
                    group.length > 0 &&
                    group.every((id) => Number.isInteger(id) && id > 0),
            )
            .slice(0, MAX_ORDER_GROUPS)
    } catch {
        return []
    }
}

const addOrderAccessGroup = (req, res, orderIds) => {
    if (!orderIds.length) {
        return
    }
    const existing = readOrderAccessGroups(req)
    const nextGroups = [
        orderIds,
        ...existing.filter(
            (group) =>
                group.length !== orderIds.length ||
                group.some((id, index) => id !== orderIds[index]),
        ),
    ].slice(0, MAX_ORDER_GROUPS)
    const token = jwt.sign({ groups: nextGroups }, config.JWT_SECRET, {
        expiresIn: "7d",
    })
    res.cookie(ORDER_ACCESS_COOKIE, token, {
        ...baseCookieOptions(),
        maxAge: ORDER_ACCESS_TTL_MS,
    })
}

const deriveDescription = (row) =>
    `${row.gender}'s ${row.category} from ${row.brand}, made with ${row.material}. Available in ${row.color}, size ${row.size}.`

const toPublicProduct = (row) => ({
    id: row.id,
    name: row.name,
    images: row.images,
    price: row.price,
    size: row.size,
    color: row.color,
    gender: row.gender,
    stock: row.stock,
    category: row.category,
    material: row.material,
    brand: row.brand,
    isAvailable: row.stock > 0,
    description: deriveDescription(row),
})

const buildSummary = (items) => {
    // The existing schema has no discount, tax, shipping, or payment rules.
    // Totals are therefore derived only from the current product prices.
    const subtotal = items.reduce((total, item) => total + item.price * item.qty, 0)
    const itemCount = items.reduce((total, item) => total + item.qty, 0)

    return {
        subtotal,
        discount: 0,
        tax: 0,
        shipping: 0,
        total: subtotal,
        itemCount,
    }
}

const getHome = async () => {
    const available = await db
        .select()
        .from(product)
        .where(gt(product.stock, 0))
        .orderBy(desc(product.id))
        .limit(24)

    const categories = await db
        .selectDistinct({ category: product.category })
        .from(product)
        .where(gt(product.stock, 0))
        .orderBy(asc(product.category))

    const products = available.map(toPublicProduct)

    return {
        hero: {
            title: "Discover your next favourite",
            subtitle:
                "Shop the latest arrivals across clothing, footwear, and accessories.",
            image: products[0]?.images ?? null,
        },
        categories: categories.map((row) => row.category),
        featuredProducts: products.slice(0, 4),
        latestProducts: products,
    }
}

const getProducts = async ({ search, category, sort, limit, offset }) => {
    const filters = []

    if (search) {
        const pattern = `%${search}%`
        filters.push(
            or(
                ilike(product.name, pattern),
                ilike(product.brand, pattern),
                ilike(product.category, pattern),
                ilike(product.material, pattern),
                ilike(product.color, pattern),
            ),
        )
    }

    if (category) {
        filters.push(eq(product.category, category))
    }

    const orderBy =
        sort === "price-asc"
            ? asc(product.price)
            : sort === "price-desc"
                ? desc(product.price)
                : desc(product.id)

    const rows = await db
        .select()
        .from(product)
        .where(filters.length ? and(...filters) : undefined)
        .orderBy(orderBy)
        .limit(limit)
        .offset(offset)

    return rows.map(toPublicProduct)
}

const getProduct = async (id) => {
    const [row] = await db
        .select()
        .from(product)
        .where(eq(product.id, id))
        .limit(1)

    if (!row) {
        throw new ApiError(404, "Product not found")
    }

    const relatedRows = await db
        .select()
        .from(product)
        .where(
            and(
                eq(product.category, row.category),
                ne(product.id, row.id),
                gt(product.stock, 0),
            ),
        )
        .orderBy(desc(product.id))
        .limit(4)

    return {
        product: toPublicProduct(row),
        relatedProducts: relatedRows.map(toPublicProduct),
    }
}

const getCart = async (items) => {
    if (!items.length) {
        return { items: [], summary: buildSummary([]) }
    }

    const rows = await db
        .select()
        .from(product)
        .where(inArray(product.id, items.map((item) => item.productId)))
    const productsById = new Map(rows.map((row) => [row.id, row]))

    const cartItems = items
        .map((item) => {
            const row = productsById.get(item.productId)
            if (!row) {
                // Keep a visible placeholder so a deleted product can be removed
                // from the cart instead of silently blocking checkout forever.
                return {
                    id: item.productId,
                    productId: item.productId,
                    name: `Product #${item.productId} (no longer available)`,
                    images: null,
                    price: 0,
                    qty: item.qty,
                    stock: 0,
                    lineTotal: 0,
                    isAvailable: false,
                    isDeleted: true,
                }
            }
            return {
                id: row.id,
                productId: row.id,
                name: row.name,
                images: row.images,
                price: row.price,
                qty: item.qty,
                stock: row.stock,
                lineTotal: row.price * item.qty,
                isAvailable: row.stock > 0 && item.qty <= row.stock,
                isDeleted: false,
            }
        })

    return { items: cartItems, summary: buildSummary(cartItems) }
}

const findCartProduct = async (productId) => {
    const [row] = await db
        .select()
        .from(product)
        .where(eq(product.id, productId))
        .limit(1)

    if (!row) {
        throw new ApiError(404, "Product not found")
    }
    return row
}

const addCartItem = async (items, productId, qty) => {
    const row = await findCartProduct(productId)
    const existing = items.find((item) => item.productId === productId)
    const nextQty = (existing?.qty ?? 0) + qty

    if (row.stock <= 0) {
        throw new ApiError(400, "This product is out of stock")
    }
    if (nextQty > row.stock) {
        throw new ApiError(400, `Only ${row.stock} unit(s) of ${row.name} are available`)
    }
    if (!existing && items.length >= MAX_CART_ITEMS) {
        throw new ApiError(400, "Your cart can contain at most 50 different products")
    }

    if (existing) {
        return items.map((item) =>
            item.productId === productId ? { ...item, qty: nextQty } : item,
        )
    }

    return [...items, { productId, qty }]
}

const updateCartItem = async (items, productId, qty) => {
    const existing = items.find((item) => item.productId === productId)
    if (!existing) {
        throw new ApiError(404, "Cart item not found")
    }

    const row = await findCartProduct(productId)
    if (row.stock <= 0) {
        throw new ApiError(400, "This product is out of stock")
    }
    if (qty > row.stock) {
        throw new ApiError(400, `Only ${row.stock} unit(s) of ${row.name} are available`)
    }

    return items.map((item) =>
        item.productId === productId ? { ...item, qty } : item,
    )
}

const removeCartItem = (items, productId) =>
    items.filter((item) => item.productId !== productId)

const resolveCustomer = async (tx, data) => {
    const [byEmail] = await tx
        .select()
        .from(customer)
        .where(eq(customer.email, data.email))
        .limit(1)
    const [byMobile] = await tx
        .select()
        .from(customer)
        .where(eq(customer.mobile, data.mobile))
        .limit(1)

    if (byEmail && byMobile && byEmail.id !== byMobile.id) {
        throw new ApiError(
            409,
            "This email and phone number belong to different customers",
        )
    }

    if (byEmail || byMobile) {
        const existing = byEmail || byMobile
        const sameEmail = byEmail && byEmail.id === existing.id
        const sameMobile = byMobile && byMobile.id === existing.id

        if (existing.status === "blocked") {
            throw new ApiError(
                403,
                "This account has been blocked. Please contact support.",
            )
        }

        if (!sameEmail || !sameMobile) {
            throw new ApiError(
                409,
                "This email or phone number is already registered with different details",
            )
        }

        const [updated] = await tx
            .update(customer)
            .set({
                name: data.name,
                address: data.address,
                gender: data.gender,
            })
            .where(eq(customer.id, existing.id))
            .returning()
        return updated
    }

    const [created] = await tx.insert(customer).values(data).returning()
    return created
}

const pruneIdempotencyCache = () => {
    const now = Date.now()
    for (const [key, entry] of idempotencyCache.entries()) {
        if (now - entry.createdAt > IDEMPOTENCY_TTL_MS) {
            idempotencyCache.delete(key)
        }
    }
}

const doCreateOrder = async (items, customerData) => {
    if (!items.length) {
        throw new ApiError(400, "Your cart is empty")
    }

    const quantities = new Map()
    for (const item of items) {
        quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.qty)
    }
    const productIds = [...quantities.keys()]

    const { orderRows, productRows, customerRow, createdAt } = await db.transaction(
        async (tx) => {
            const resolvedCustomer = await resolveCustomer(tx, customerData)
            const rows = await tx
                .select()
                .from(product)
                .where(inArray(product.id, productIds))
            const productsById = new Map(rows.map((row) => [row.id, row]))

            for (const [productId, qty] of quantities) {
                const row = productsById.get(productId)
                if (!row) {
                    throw new ApiError(
                        400,
                        "A product in your cart is no longer available",
                    )
                }
                if (row.stock < qty) {
                    throw new ApiError(
                        409,
                        `Only ${row.stock} unit(s) of ${row.name} are left in stock`,
                    )
                }
            }

            for (const [productId, qty] of quantities) {
                const [updated] = await tx
                    .update(product)
                    .set({ stock: sql`${product.stock} - ${qty}` })
                    .where(and(eq(product.id, productId), gte(product.stock, qty)))
                    .returning({ id: product.id })
                if (!updated) {
                    throw new ApiError(
                        409,
                        "Stock changed while placing your order. Please review your cart.",
                    )
                }
            }

            const orderCreatedAt = new Date()
            const inserted = await tx
                .insert(order)
                .values(
                    [...quantities.entries()].map(([productId, qty]) => ({
                        status: "placed",
                        customer_id: resolvedCustomer.id,
                        product_id: productId,
                        qty,
                        created_id: orderCreatedAt,
                    })),
                )
                .returning()

            return {
                orderRows: inserted,
                productRows: productsById,
                customerRow: resolvedCustomer,
                createdAt: orderCreatedAt,
            }
        },
    )

    const orderIds = orderRows.map((row) => row.id)
    const orderId = Math.min(...orderIds)
    const itemsWithDetails = orderRows.map((row) => {
        const item = productRows.get(row.product_id)
        return {
            productId: row.product_id,
            name: item.name,
            images: item.images,
            price: item.price,
            qty: row.qty,
            lineTotal: item.price * row.qty,
        }
    })

    return {
        orderIds,
        result: {
            orderId,
            orderNumber: `ORD-${String(orderId).padStart(6, "0")}`,
            status: orderRows[0]?.status ?? "placed",
            createdAt,
            customerName: customerRow.name,
            items: itemsWithDetails,
            summary: buildSummary(itemsWithDetails),
        },
    }
}

const createOrder = async ({ items, customer: customerData, idempotencyKey }) => {
    pruneIdempotencyCache()

    // Scope the key to the customer so one caller cannot replay another
    // caller's order result by guessing a key alone.
    const cacheKey = idempotencyKey
        ? `${customerData.email}:${idempotencyKey}`
        : ""

    if (cacheKey) {
        const cached = idempotencyCache.get(cacheKey)
        if (cached?.promise) {
            return cached.promise
        }
        if (cached?.value && Date.now() - cached.createdAt <= IDEMPOTENCY_TTL_MS) {
            return cached.value
        }
        if (cached) {
            idempotencyCache.delete(cacheKey)
        }

        const execution = doCreateOrder(items, customerData)
        idempotencyCache.set(cacheKey, {
            createdAt: Date.now(),
            promise: execution,
        })

        try {
            const value = await execution
            idempotencyCache.set(cacheKey, {
                createdAt: Date.now(),
                value,
            })
            return value
        } catch (error) {
            idempotencyCache.delete(cacheKey)
            throw error
        }
    }

    return doCreateOrder(items, customerData)
}

const getOrder = async (id, accessGroups) => {
    const group = accessGroups.find((ids) => ids.includes(id))
    if (!group) {
        throw new ApiError(404, "Order not found")
    }

    const rows = await db
        .select({
            orderId: order.id,
            status: order.status,
            createdAt: order.created_id,
            qty: order.qty,
            customerName: customer.name,
            customerStatus: customer.status,
            productId: product.id,
            name: product.name,
            images: product.images,
            price: product.price,
        })
        .from(order)
        .innerJoin(product, eq(order.product_id, product.id))
        .innerJoin(customer, eq(order.customer_id, customer.id))
        .where(inArray(order.id, group))

    if (!rows.length || !rows.some((row) => row.orderId === id)) {
        throw new ApiError(404, "Order not found")
    }

    if (rows[0].customerStatus === "blocked") {
        throw new ApiError(403, "This account has been blocked. Please contact support.")
    }

    const orderId = Math.min(...rows.map((row) => row.orderId))
    const items = rows.map((row) => ({
        productId: row.productId,
        name: row.name,
        images: row.images,
        price: row.price,
        qty: row.qty,
        lineTotal: row.price * row.qty,
    }))

    return {
        orderId,
        orderNumber: `ORD-${String(orderId).padStart(6, "0")}`,
        status: rows[0].status,
        createdAt: rows[0].createdAt,
        customerName: rows[0].customerName,
        items,
        summary: buildSummary(items),
    }
}

// ---------------------------------------------------------------------------
// Customer order history (authenticated customer, scoped to their own orders)
// ---------------------------------------------------------------------------

// Match every row of the order that contains row `id` AND belongs to the
// customer. The subquery also enforces ownership so a guessed order id from
// another customer cannot be opened (OWASP API1: Broken Object Level Auth).
const customerOrderGroupCondition = (customerId, id) =>
    and(
        eq(order.customer_id, customerId),
        eq(
            order.created_id,
            sql`(select ${order.created_id} from ${order} where ${order.id} = ${id} and ${order.customer_id} = ${customerId})`,
        ),
    )

const listCustomerOrders = async (customerId) => {
    const rows = await db
        .select({
            orderId: sql`min(${order.id})`.mapWith(Number),
            createdAt: order.created_id,
            status: sql`min(${order.status})`,
            itemCount: sql`sum(${order.qty})`.mapWith(Number),
            total: sql`sum(${product.price} * ${order.qty})`.mapWith(Number),
        })
        .from(order)
        .innerJoin(product, eq(order.product_id, product.id))
        .where(eq(order.customer_id, customerId))
        .groupBy(order.customer_id, order.created_id)
        .orderBy(desc(order.created_id), desc(sql`min(${order.id})`))

    return rows.map((row) => {
        const status = normalizeOrderStatus(row.status)
        return {
            orderId: row.orderId,
            orderNumber: toOrderNumber(row.orderId),
            status,
            statusLabel: getOrderStatusLabel(status),
            createdAt: row.createdAt,
            itemCount: row.itemCount,
            total: row.total,
            paymentMethod: PAYMENT_METHOD,
            paymentStatus: PAYMENT_STATUS,
        }
    })
}

const getCustomerOrder = async (customerId, id) => {
    const rows = await db
        .select({
            orderItemId: order.id,
            status: order.status,
            createdAt: order.created_id,
            qty: order.qty,
            productId: product.id,
            name: product.name,
            images: product.images,
            price: product.price,
        })
        .from(order)
        .innerJoin(product, eq(order.product_id, product.id))
        .where(customerOrderGroupCondition(customerId, id))
        .orderBy(asc(order.id))

    if (!rows.length) {
        throw new ApiError(404, "Order not found")
    }

    const items = rows.map((row) => ({
        orderItemId: row.orderItemId,
        productId: row.productId,
        name: row.name,
        images: row.images,
        price: row.price,
        qty: row.qty,
        lineTotal: row.price * row.qty,
    }))
    const orderId = Math.min(...rows.map((row) => row.orderItemId))
    const status = normalizeOrderStatus(rows[0].status)

    return {
        orderId,
        orderNumber: toOrderNumber(orderId),
        status,
        statusLabel: getOrderStatusLabel(status),
        createdAt: rows[0].createdAt,
        items,
        summary: buildSummary(items),
        paymentMethod: PAYMENT_METHOD,
        paymentStatus: PAYMENT_STATUS,
    }
}

module.exports = {
    ApiError,
    readCartItems,
    writeCartItems,
    clearCart,
    readOrderAccessGroups,
    addOrderAccessGroup,
    listCustomerOrders,
    getCustomerOrder,
    getHome,
    getProducts,
    getProduct,
    getCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    createOrder,
    getOrder,
}
