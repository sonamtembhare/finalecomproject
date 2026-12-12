---
name: Product Seeding
description: How the product catalog, image resolution, and idempotent seeding work, and how to add or reseed products. Use when changing seed data, adding products, or regenerating product images.
---

# Product seeding

Three pieces under `api/seeder/`:

1. `data/catalog.js` — the product list **without** image URLs. Each row has an
   `imageQuery` describing the product (e.g. `"men oxford shirt"`).
2. `generate-product-images.js` — resolves one real, relevant Unsplash photo per
   `imageQuery` and writes `data/products.json`. Skips premium photos, keeps
   every URL distinct, and takes the field-agnostic free `images.unsplash.com`
   CDN URL. Send **no** custom `User-Agent`; the search endpoint rejects spoofed
   agents with `403`.
3. `seed-products.js` — inserts missing products, matching by `name`.

## Commands

```bash
npm run seed:images           # regenerate data/products.json (needs network)
npm run seed:products         # insert products that do not exist yet
npm run seed:products:update  # also resync existing seeded rows (overwrites stock)
npm run seed:products:reset   # delete catalog products, then insert
npm run seed                  # admin (if missing) + products
```

The seeder reuses the app's shared Drizzle connection (`api/config/db.js`) and
the existing `product` model. It never creates its own pool.

## To add products

1. Append rows to `data/catalog.js` (unique `name`, sensible `imageQuery`).
2. `npm run seed:images` and confirm every row got an image.
3. `npm run seed:products`.

## To change the schema

Edit `api/models/*`, then:

```bash
npx drizzle-kit generate --name <change>
npx drizzle-kit migrate
```

If a database was created outside `drizzle-kit migrate` (empty
`drizzle.__drizzle_migrations`), baseline the applied migrations before running
`migrate` so it does not try to recreate existing tables.

## Verify

After seeding, query the database and report real counts (products, distinct
images, distinct categories). Do not report success from the console line alone.
