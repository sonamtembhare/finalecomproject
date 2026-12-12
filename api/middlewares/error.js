// Centralised 404 and error handling.
//
// Keeps error responses small and predictable: known client errors carry a
// safe message, everything else becomes a generic 500 so internal details,
// stack traces, and database errors never reach the client (OWASP A05).

const notFound = (req, res) => {
    res.status(404).json({ message: "Not found" })
}

// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error)
    }

    // Multer upload errors.
    if (error?.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({ message: "Image must be 5 MB or smaller" })
    }
    if (error?.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({ message: "Unexpected file field" })
    }
    if (error?.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large" })
    }
    if (error?.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON body" })
    }

    const statusCode =
        Number.isInteger(error?.statusCode) && error.statusCode >= 400
            ? error.statusCode
            : Number.isInteger(error?.status) && error.status >= 400
              ? error.status
              : 500

    if (statusCode >= 500) {
        console.error(error)
        return res.status(500).json({ message: "Unexpected server error" })
    }

    return res.status(statusCode).json({
        message: typeof error?.message === "string" ? error.message : "Request failed",
    })
}

module.exports = { notFound, errorHandler }
