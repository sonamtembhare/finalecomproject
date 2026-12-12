const {
    and,
    asc,
    desc,
    eq,
    ilike,
    inArray,
    or,
    sql,
} = require("drizzle-orm")
const db = require("../config/db")
const { customer, order, product } = require("../models")
const {
    ORDER_STATUSES,
    ORDER_STATUS_FLOW,
    getAllowedOrderStatuses,
    getOrderStatusLabel,
    normalizeOrderStatus,
} = require("../validators/admin.validator")

const PAYMENT_METHOD = "Cash on Delivery"
const PAYMENT_STATUS = "Unpaid"

class ApiError extends Error {
    constructor(statusCode, message) {
        super(message)
        this.name = "ApiError"
        this.statusCode = statusCode
    }
}

const toAdminCustomer = (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    mobile: row.mobile,
    address: row.address,
    gender: row.gender,
    status: row.status,
    createdAt: row.createdAt,
})

const listCustomers = async ({ search, status, limit, offset }) => {
    const filters = []

    if (search) {
        const pattern = `%${search}%`
        filters.push(
            or(
                ilike(customer.name, pattern),
                ilike(customer.email, pattern),
                ilike(customer.mobile, pattern),
            ),
        )
    }

    if (status) {
        filters.push(eq(customer.status, status))
    }

    const where = filters.length ? and(...filters) : undefined

    const [countRow] = await db
        .select({ total: sql`count(*)`.mapWith(Number) })
        .from(customer)
        .where(where)

    const rows = await db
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
        .where(where)
        .orderBy(desc(customer.createdAt), desc(customer.id))
        .limit(limit)
        .offset(offset)

    return {
        items: rows.map(toAdminCustomer),
        total: Number(countRow?.total ?? 0),
        limit,
        offset,
    }
}

const getCustomerById = async (id) => {
    const [row] = await db
        .select()
        .from(customer)
        .where(eq(customer.id, id))
        .limit(1)

    if (!row) {
        throw new ApiError(404, "Customer not found")
    }

    return toAdminCustomer(row)
}

const updateCustomerStatus = async (id, status) => {
    const [existing] = await db
        .select()
        .from(customer)
        .where(eq(customer.id, id))
        .limit(1)

    if (!existing) {
        throw new ApiError(404, "Customer not found")
    }

    if (existing.status === status) {
        return toAdminCustomer(existing)
    }

    const [updated] = await db
        .update(customer)
        .set({ status })
        .where(eq(customer.id, id))
        .returning()

    return toAdminCustomer(updated)
}

const buildOrderGroupConditionById = (id) =>
    and(
        // Keep the anchor row's values inside SQL so timestamp precision is
        // preserved when grouping rows that were created together.
        eq(
            order.customer_id,
            sql`(select ${order.customer_id} from ${order} where ${order.id} = ${id})`,
        ),
        eq(
            order.created_id,
            sql`(select ${order.created_id} from ${order} where ${order.id} = ${id})`,
        ),
    )

const loadOrderGroupRows = async (id, executor = db) => {
    const [anchor] = await executor
        .select({ id: order.id })
        .from(order)
        .where(eq(order.id, id))
        .limit(1)

    if (!anchor) {
        throw new ApiError(404, "Order not found")
    }

    return executor
        .select({
            orderItemId: order.id,
            status: order.status,
            createdAt: order.created_id,
            customerId: customer.id,
            customerName: customer.name,
            customerEmail: customer.email,
            customerMobile: customer.mobile,
            customerAddress: customer.address,
            customerGender: customer.gender,
            customerStatus: customer.status,
            productId: product.id,
            productName: product.name,
            productImages: product.images,
            productPrice: product.price,
            qty: order.qty,
        })
        .from(order)
        .innerJoin(customer, eq(order.customer_id, customer.id))
        .innerJoin(product, eq(order.product_id, product.id))
        .where(buildOrderGroupConditionById(id))
        .orderBy(asc(order.id))
}

const buildOrderDetail = (rows) => {
    if (!rows.length) {
        throw new ApiError(404, "Order not found")
    }

    const first = rows[0]
    const status = normalizeOrderStatus(first.status)
    const items = rows.map((row) => ({
        orderItemId: row.orderItemId,
        productId: row.productId,
        name: row.productName,
        images: row.productImages,
        price: row.productPrice,
        qty: row.qty,
        lineTotal: row.productPrice * row.qty,
    }))
    const subtotal = items.reduce((total, item) => total + item.lineTotal, 0)
    const itemCount = items.reduce((total, item) => total + item.qty, 0)
    const orderId = Math.min(...rows.map((row) => row.orderItemId))

    // The existing schema stores no payment, tax, discount, or shipping rules.
    // The store only supports cash on delivery, so these values are derived
    // consistently with the storefront checkout and cannot be edited here.
    return {
        orderId,
        orderNumber: `ORD-${String(orderId).padStart(6, "0")}`,
        status,
        statusLabel: getOrderStatusLabel(status),
        createdAt: first.createdAt,
        customer: {
            id: first.customerId,
            name: first.customerName,
            email: first.customerEmail,
            mobile: first.customerMobile,
            address: first.customerAddress,
            gender: first.customerGender,
            status: first.customerStatus,
        },
        items,
        summary: {
            subtotal,
            discount: 0,
            tax: 0,
            shipping: 0,
            total: subtotal,
            itemCount,
        },
        paymentMethod: PAYMENT_METHOD,
        paymentStatus: PAYMENT_STATUS,
        allowedStatuses: getAllowedOrderStatuses(status),
    }
}

const listOrders = async ({ search, status, limit, offset }) => {
    const filters = []

    if (search) {
        const pattern = `%${search}%`
        const searchFilters = [
            ilike(customer.name, pattern),
            ilike(customer.email, pattern),
            ilike(customer.mobile, pattern),
        ]
        const orderNumberMatch = /^(?:ord-?)?0*(\d{1,9})$/i.exec(search)
        if (orderNumberMatch) {
            // Match the whole order group, not only the anchor row, so
            // totals and item counts stay complete for grouped orders.
            searchFilters.push(
                buildOrderGroupConditionById(Number(orderNumberMatch[1])),
            )
        }
        filters.push(or(...searchFilters))
    }

    if (status) {
        filters.push(eq(order.status, status))
    }

    const where = filters.length ? and(...filters) : undefined

    const [countRow] = await db
        .select({
            total: sql`count(distinct (${order.customer_id}, ${order.created_id}))`.mapWith(
                Number,
            ),
        })
        .from(order)
        .innerJoin(customer, eq(order.customer_id, customer.id))
        .where(where)

    const rows = await db
        .select({
            orderId: sql`min(${order.id})`.mapWith(Number),
            createdAt: order.created_id,
            customerId: customer.id,
            customerName: customer.name,
            customerEmail: customer.email,
            customerMobile: customer.mobile,
            customerStatus: customer.status,
            status: sql`min(${order.status})`,
            itemCount: sql`sum(${order.qty})`.mapWith(Number),
            total: sql`sum(${product.price} * ${order.qty})`.mapWith(Number),
        })
        .from(order)
        .innerJoin(customer, eq(order.customer_id, customer.id))
        .innerJoin(product, eq(order.product_id, product.id))
        .where(where)
        .groupBy(
            order.customer_id,
            order.created_id,
            customer.id,
            customer.name,
            customer.email,
            customer.mobile,
            customer.status,
        )
        .orderBy(desc(order.created_id), desc(sql`min(${order.id})`))
        .limit(limit)
        .offset(offset)

    const items = rows.map((row) => {
        const normalizedStatus = normalizeOrderStatus(row.status)
        return {
            orderId: row.orderId,
            orderNumber: `ORD-${String(row.orderId).padStart(6, "0")}`,
            createdAt: row.createdAt,
            customer: {
                id: row.customerId,
                name: row.customerName,
                email: row.customerEmail,
                mobile: row.customerMobile,
                status: row.customerStatus,
            },
            status: normalizedStatus,
            statusLabel: getOrderStatusLabel(normalizedStatus),
            itemCount: row.itemCount,
            total: row.total,
            paymentMethod: PAYMENT_METHOD,
            paymentStatus: PAYMENT_STATUS,
        }
    })

    return {
        items,
        total: Number(countRow?.total ?? 0),
        limit,
        offset,
    }
}

const getOrderById = async (id) => {
    const rows = await loadOrderGroupRows(id)
    return buildOrderDetail(rows)
}

const updateOrderStatus = async (id, nextStatus) =>
    db.transaction(async (tx) => {
        const rows = await loadOrderGroupRows(id, tx)
        const currentStatus = normalizeOrderStatus(rows[0].status)
        const allowed = ORDER_STATUS_FLOW[currentStatus] ?? []

        if (currentStatus !== nextStatus && !allowed.includes(nextStatus)) {
            throw new ApiError(
                409,
                `Order status cannot change from ${getOrderStatusLabel(
                    currentStatus,
                )} to ${getOrderStatusLabel(nextStatus)}`,
            )
        }

        if (currentStatus !== nextStatus) {
            const orderItemIds = rows.map((row) => row.orderItemId)
            await tx
                .update(order)
                .set({ status: nextStatus })
                .where(inArray(order.id, orderItemIds))
        }

        const updatedRows = await loadOrderGroupRows(id, tx)
        return buildOrderDetail(updatedRows)
    })

const getStats = async () => {
    const [productStats] = await db
        .select({
            total: sql`count(*)`.mapWith(Number),
            inStock: sql`count(*) filter (where ${product.stock} > 0)`.mapWith(Number),
            outOfStock: sql`count(*) filter (where ${product.stock} = 0)`.mapWith(Number),
            lowStock: sql`count(*) filter (where ${product.stock} > 0 and ${product.stock} <= 5)`.mapWith(
                Number,
            ),
            inventoryValue: sql`coalesce(sum(${product.price} * ${product.stock}), 0)`.mapWith(
                Number,
            ),
            categories: sql`count(distinct ${product.category})`.mapWith(Number),
        })
        .from(product)

    const [customerStats] = await db
        .select({
            total: sql`count(*)`.mapWith(Number),
            active: sql`count(*) filter (where ${customer.status} = 'active')`.mapWith(Number),
            blocked: sql`count(*) filter (where ${customer.status} = 'blocked')`.mapWith(Number),
        })
        .from(customer)

    const [orderStats] = await db
        .select({
            total: sql`count(distinct (${order.customer_id}, ${order.created_id}))`.mapWith(
                Number,
            ),
            itemsSold: sql`coalesce(sum(${order.qty}) filter (where ${order.status} <> 'cancelled'), 0)`.mapWith(
                Number,
            ),
            revenue: sql`coalesce(sum(${product.price} * ${order.qty}) filter (where ${order.status} <> 'cancelled'), 0)`.mapWith(
                Number,
            ),
        })
        .from(order)
        .innerJoin(product, eq(order.product_id, product.id))

    const statusRows = await db
        .select({
            status: order.status,
            count: sql`count(distinct (${order.customer_id}, ${order.created_id}))`.mapWith(
                Number,
            ),
        })
        .from(order)
        .groupBy(order.status)

    const byStatus = ORDER_STATUSES.reduce((accumulator, status) => {
        accumulator[status] = 0
        return accumulator
    }, {})
    for (const row of statusRows) {
        const status = normalizeOrderStatus(row.status)
        byStatus[status] = (byStatus[status] ?? 0) + row.count
    }

    const lowStockProducts = await db
        .select({
            id: product.id,
            name: product.name,
            images: product.images,
            stock: product.stock,
            category: product.category,
        })
        .from(product)
        .where(sql`${product.stock} <= 5`)
        .orderBy(asc(product.stock), asc(product.id))
        .limit(5)

    const topProducts = await db
        .select({
            id: product.id,
            name: product.name,
            images: product.images,
            category: product.category,
            sold: sql`sum(${order.qty})`.mapWith(Number),
            revenue: sql`sum(${product.price} * ${order.qty})`.mapWith(Number),
        })
        .from(order)
        .innerJoin(product, eq(order.product_id, product.id))
        .where(sql`${order.status} <> 'cancelled'`)
        .groupBy(product.id, product.name, product.images, product.category)
        .orderBy(desc(sql`sum(${order.qty})`))
        .limit(5)

    const recentOrders = (await listOrders({ search: "", status: "", limit: 5, offset: 0 }))
        .items

    const totalOrders = orderStats?.total ?? 0
    const revenue = orderStats?.revenue ?? 0

    return {
        generatedAt: new Date().toISOString(),
        products: {
            total: productStats?.total ?? 0,
            inStock: productStats?.inStock ?? 0,
            outOfStock: productStats?.outOfStock ?? 0,
            lowStock: productStats?.lowStock ?? 0,
            categories: productStats?.categories ?? 0,
            inventoryValue: productStats?.inventoryValue ?? 0,
        },
        customers: {
            total: customerStats?.total ?? 0,
            active: customerStats?.active ?? 0,
            blocked: customerStats?.blocked ?? 0,
        },
        orders: {
            total: totalOrders,
            itemsSold: orderStats?.itemsSold ?? 0,
            revenue,
            averageOrderValue: totalOrders ? Math.round(revenue / totalOrders) : 0,
            byStatus,
        },
        lowStockProducts,
        topProducts,
        recentOrders,
    }
}

module.exports = {
    ApiError,
    listCustomers,
    getCustomerById,
    updateCustomerStatus,
    listOrders,
    getOrderById,
    updateOrderStatus,
    getStats,
}
