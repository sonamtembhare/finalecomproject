const { ValidationError } = require("./public.validator")

const GENDERS = ["Male", "Female"]
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MOBILE_PATTERN = /^[+\d][\d\s-]{6,19}$/
const MIN_PASSWORD = 8
const MAX_PASSWORD = 72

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

const parseEmail = (value) => {
    const email = toTrimmedString(value, "Email", 3, 200).toLowerCase()
    if (!EMAIL_PATTERN.test(email)) {
        throw new ValidationError("Enter a valid email address")
    }
    return email
}

const parsePassword = (value) => {
    if (typeof value !== "string") {
        throw new ValidationError("Password is required")
    }
    if (value.length < MIN_PASSWORD || value.length > MAX_PASSWORD) {
        throw new ValidationError(
            `Password must be between ${MIN_PASSWORD} and ${MAX_PASSWORD} characters`,
        )
    }
    if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
        throw new ValidationError("Password must include at least one letter and one number")
    }
    return value
}

const parseRegister = (body = {}) => {
    const name = toTrimmedString(body.name, "Name", 2, 100)
    const email = parseEmail(body.email)

    const mobile = toTrimmedString(body.mobile, "Phone", 7, 20)
    if (!MOBILE_PATTERN.test(mobile)) {
        throw new ValidationError("Enter a valid phone number")
    }

    const address = toTrimmedString(body.address, "Address", 5, 500)

    const genderInput = toTrimmedString(body.gender, "Gender", 4, 6)
    const gender = GENDERS.find((option) => option.toLowerCase() === genderInput.toLowerCase())
    if (!gender) {
        throw new ValidationError("Gender must be Male or Female")
    }

    const password = parsePassword(body.password)

    return { name, email, mobile, address, gender, password }
}

const parseLogin = (body = {}) => {
    const email = parseEmail(body.email)
    if (typeof body.password !== "string" || body.password.length === 0 || body.password.length > MAX_PASSWORD) {
        throw new ValidationError("Password is required")
    }
    return { email, password: body.password }
}

module.exports = {
    ValidationError,
    GENDERS,
    parseEmail,
    parseRegister,
    parseLogin,
}
