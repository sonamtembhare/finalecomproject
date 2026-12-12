const GENDERS = ["Male", "Female"]

class ValidationError extends Error {
    constructor(message) {
        super(message)
        this.name = "ValidationError"
        this.statusCode = 400
    }
}

const toPositiveInt = (value, label) => {
    const number = Number(value)
    if (!Number.isInteger(number) || number <= 0) {
        throw new ValidationError(`${label} must be a positive whole number`)
    }
    return number
}

const toOptionalInt = (value, fallback, min, max) => {
    if (value === undefined || value === null || value === "") {
        return fallback
    }
    const number = Number(value)
    if (!Number.isInteger(number) || number < min || number > max) {
        throw new ValidationError(`Value must be a whole number between ${min} and ${max}`)
    }
    return number
}

const toTrimmedString = (value, label, min, max) => {
    if (typeof value !== "string") {
        throw new ValidationError(`${label} is required`)
    }
    const trimmed = value.trim()
    if (trimmed.length < min || trimmed.length > max) {
        throw new ValidationError(`${label} must be between ${min} and ${max} characters`)
    }
    return trimmed
}

const parseId = (value, label = "id") => toPositiveInt(value, label)

const parseCartItem = (body = {}) => ({
    productId: toPositiveInt(body.productId, "productId"),
    qty: body.qty === undefined ? 1 : toPositiveInt(body.qty, "qty"),
})

const parseCartQuantity = (body = {}) => ({
    qty: toPositiveInt(body.qty, "qty"),
})

const parseProductQuery = (query = {}) => {
    const search = typeof query.search === "string" ? query.search.trim().slice(0, 100) : ""
    const category = typeof query.category === "string" ? query.category.trim().slice(0, 100) : ""
    const sort = ["newest", "price-asc", "price-desc"].includes(query.sort)
        ? query.sort
        : "newest"
    return {
        search,
        category,
        sort,
        limit: toOptionalInt(query.limit, 24, 1, 60),
        offset: toOptionalInt(query.offset, 0, 0, 10000),
    }
}

const parseCustomer = (body = {}) => {
    const source = body.customer && typeof body.customer === "object" ? body.customer : body
    const name = toTrimmedString(source.name, "Name", 2, 100)
    const email = toTrimmedString(source.email, "Email", 3, 200).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new ValidationError("Enter a valid email address")
    }
    const mobile = toTrimmedString(source.mobile, "Phone", 7, 20)
    if (!/^[+\d][\d\s-]{6,19}$/.test(mobile)) {
        throw new ValidationError("Enter a valid phone number")
    }
    const address = toTrimmedString(source.address, "Address", 5, 500)
    const genderInput = toTrimmedString(source.gender, "Gender", 4, 6)
    const gender = GENDERS.find(
        (option) => option.toLowerCase() === genderInput.toLowerCase(),
    )
    if (!gender) {
        throw new ValidationError("Gender must be Male or Female")
    }
    return { name, email, mobile, address, gender }
}

module.exports = {
    GENDERS,
    ValidationError,
    parseId,
    parseCartItem,
    parseCartQuantity,
    parseProductQuery,
    parseCustomer,
}
