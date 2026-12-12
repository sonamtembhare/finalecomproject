// Resolves a real, relevant photo for every catalog entry and writes
// `data/products.json`, which the seeder inserts into the database.
//
// Images come from Unsplash's public search endpoint. Only free
// `images.unsplash.com` photos are used (premium `plus.unsplash.com` results are
// skipped) and each photo is used at most once, so every product shows a
// distinct, on-topic image. Run this only when you change the catalog:
//
//   node seeder/generate-product-images.js
//
// The generated file is committed so seeding never needs the network.

const fs = require("fs")
const path = require("path")
const catalog = require("./data/catalog")

const OUTPUT = path.join(__dirname, "data", "products.json")
const SEARCH_URL = "https://unsplash.com/napi/search/photos"
const PER_PAGE = 20
const usedPhotoIds = new Set()

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const isUsable = (photo) =>
    typeof photo?.urls?.raw === "string" &&
    photo.urls.raw.startsWith("https://images.unsplash.com/") &&
    typeof photo.id === "string"

const buildImageUrl = (photo) => {
    const base = photo.urls.raw.split("?")[0]
    return `${base}?auto=format&fit=crop&w=900&q=80`
}

const fetchImageForQuery = async (query) => {
    const url = `${SEARCH_URL}?query=${encodeURIComponent(query)}&per_page=${PER_PAGE}`
    // Send no custom headers: Unsplash's public search endpoint rejects
    // requests that present a spoofed User-Agent.
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`search failed (${response.status})`)
    }
    const data = await response.json()
    const results = Array.isArray(data?.results) ? data.results : []
    const photo = results.find(
        (candidate) => isUsable(candidate) && !usedPhotoIds.has(candidate.id),
    )
    if (!photo) {
        throw new Error("no unused free image found")
    }
    usedPhotoIds.add(photo.id)
    return buildImageUrl(photo)
}

const resolveWithRetry = async (query, attempts = 3) => {
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
        try {
            return await fetchImageForQuery(query)
        } catch (error) {
            if (attempt === attempts) {
                throw error
            }
            await sleep(400 * attempt)
        }
    }
    return null
}

const main = async () => {
    const products = []
    const failures = []

    for (const [index, item] of catalog.entries()) {
        const { imageQuery, ...fields } = item
        try {
            const images = await resolveWithRetry(imageQuery)
            products.push({ ...fields, images })
        } catch (error) {
            failures.push({ name: item.name, query: imageQuery, error: error.message })
            products.push({ ...fields, images: null })
        }
        process.stdout.write(`\rresolved ${index + 1}/${catalog.length} images`)
        await sleep(150)
    }

    process.stdout.write("\n")

    const missing = products.filter((product) => !product.images)
    if (missing.length) {
        console.error(
            `\n${missing.length} product(s) still need an image:`,
            missing.map((product) => product.name).join(", "),
        )
        console.error("Re-run after fixing the catalog, or set the URL by hand.")
        process.exitCode = 1
    }

    fs.writeFileSync(OUTPUT, `${JSON.stringify(products, null, 2)}\n`)
    console.log(`Wrote ${products.length} products to ${path.relative(process.cwd(), OUTPUT)}`)
    if (failures.length) {
        console.log(JSON.stringify(failures, null, 2))
    }
}

main().catch((error) => {
    console.error(error)
    process.exit(1)
})
