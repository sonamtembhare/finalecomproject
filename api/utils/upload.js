const multer = require("multer")

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/gif",
])

// Restrict uploads to a single image of a known type and bounded size
// (OWASP API4: Unrestricted Resource Consumption). Invalid types surface as a
// 400 through the central error handler.
const upload = multer({
    storage: multer.diskStorage({}),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter(req, file, callback) {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            const error = new Error("Only JPEG, PNG, WebP, AVIF, or GIF images are allowed")
            error.statusCode = 400
            return callback(error)
        }
        return callback(null, true)
    },
}).single("hero") // frontend sends the field name "hero"

module.exports = upload
