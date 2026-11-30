const config = {
    FRONTEND_LIVE_URL: process.env.FRONTEND_LIVE_URL,
    FRONT_LOCAL_URL: process.env.FRONT_LOCAL_URL,
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    FRONTEND_URL: process.env.NODE_ENV === "development"
        ? process.env.FRONT_LOCAL_URL
        : process.env.FRONTEND_LIVE_URL
}



module.exports = config