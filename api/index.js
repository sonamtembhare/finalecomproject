const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const config = require("./config")
const { helmetMiddleware, apiLimiter } = require("./middlewares/security")
const { notFound, errorHandler } = require("./middlewares/error")

const app = express()

// Do not advertise the framework, and trust the first proxy hop (Vercel) so
// rate limiting sees the real client IP from X-Forwarded-For.
app.disable("x-powered-by")
app.set("trust proxy", 1)

const corsOptions = {
    origin(origin, callback) {
        // Same-origin/native clients (mobile apps, curl) send no Origin header.
        if (!origin || config.CORS_ORIGINS.includes(origin)) {
            return callback(null, true)
        }
        // Disallowed origins simply receive no CORS headers, so the browser
        // blocks the response without the API treating it as a server error.
        return callback(null, false)
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
    maxAge: 600,
}

app.use(helmetMiddleware)
app.use(cors(corsOptions))
app.use(express.json({ limit: "100kb" }))
app.use(express.urlencoded({ extended: false, limit: "100kb" }))
app.use(cookieParser())
app.use(apiLimiter)

app.get("/health", (req, res) => {
    return res.json({
        message: "server running",
        environment: config.NODE_ENV,
        frontend: config.FRONTEND_URL,
    })
})

app.use("/auth", require("./routes/auth.routes"))
app.use("/admin", require("./routes/admin.routes"))
app.use("/public", require("./routes/public.routes"))

app.use(notFound)
app.use(errorHandler)

// Only listen when run directly (e.g. `node index.js` or `npm run dev`).
// Serverless platforms import the app and manage the lifecycle themselves.
if (require.main === module) {
    app.listen(config.PORT, () => {
        console.log(`API listening on port ${config.PORT} (${config.NODE_ENV})`)
    })
}

module.exports = app
