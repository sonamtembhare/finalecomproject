import { Link, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import ProductCard from '../../components/product-card/ProductCard'
import ProductImage from '../../components/product-image/ProductImage'
import {
  useGetHomeQuery,
  useGetProductsQuery,
} from '../../redux/services/public.service'
import { getErrorMessage } from '../../utils/format'

function ProductGridSkeleton({ count = 4 }) {
  return (
    <div className="row g-4">
      {Array.from({ length: count }).map((_, index) => (
        <div className="col-12 col-sm-6 col-lg-3" key={index}>
          <div className="card border-0 shadow-sm h-100 placeholder-glow">
            <div className="placeholder product-card__image w-100" />
            <div className="card-body">
              <p className="placeholder col-8 mb-2" />
              <p className="placeholder col-5 mb-3" />
              <p className="placeholder col-4 mb-0" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProductGrid({ products }) {
  return (
    <div className="row g-4">
      {products.map((product) => (
        <div className="col-12 col-sm-6 col-lg-3" key={product.id}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  )
}

function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = (searchParams.get('search') ?? '').trim()
  const category = (searchParams.get('category') ?? '').trim()
  const hasFilters = Boolean(search || category)

  const homeQuery = useGetHomeQuery()
  const productsQuery = useGetProductsQuery(
    { search, category },
    { skip: !hasFilters },
  )

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    })
    setSearchParams(next)
  }

  if (homeQuery.isLoading) {
    return (
      <main className="container py-4 py-lg-5">
        <div className="placeholder-glow mb-4">
          <div className="placeholder w-100 rounded-4 hero-skeleton" />
        </div>
        <ProductGridSkeleton count={8} />
      </main>
    )
  }

  if (homeQuery.isError) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>
            {getErrorMessage(homeQuery.error, 'Unable to load the storefront.')}
          </span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => homeQuery.refetch()}
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  const home = homeQuery.data?.result
  const hero = home?.hero
  const categories = home?.categories ?? []
  const featuredProducts = home?.featuredProducts ?? []
  const latestProducts = home?.latestProducts ?? []
  const filteredProducts = productsQuery.data?.result ?? []
  const featuredImage = hero?.image ?? latestProducts[0]?.images

  return (
    <main>
      <section className="container pt-4 pt-lg-5">
        <div className="hero-banner rounded-4 overflow-hidden text-white p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="badge text-bg-light text-uppercase mb-3">
                New season
              </span>
              <h1 className="display-5 fw-bold mb-3">
                {hero?.title ?? 'Discover your next favourite'}
              </h1>
              <p className="lead text-white-50 mb-4">
                {hero?.subtitle ??
                  'Shop the latest arrivals across clothing, footwear, and accessories.'}
              </p>
              <div className="d-flex flex-wrap gap-2">
                <a href="#products" className="btn btn-light btn-lg">
                  Shop Now
                </a>
                <Link to="/cart" className="btn btn-outline-light btn-lg">
                  View Cart
                </Link>
              </div>
            </div>
            <div className="col-lg-5">
              <ProductImage
                src={featuredImage}
                alt={latestProducts[0]?.name ?? 'Featured product'}
                className="w-100 rounded-4 hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="container mt-4 mt-lg-5">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="text-body-secondary small text-uppercase fw-semibold me-2">
              Shop by category
            </span>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={clsx(
                  'btn btn-sm rounded-pill',
                  category === item ? 'btn-dark' : 'btn-outline-secondary',
                )}
                onClick={() =>
                  updateFilters({ category: category === item ? '' : item })
                }
              >
                {item}
              </button>
            ))}
            {hasFilters && (
              <button
                type="button"
                className="btn btn-link btn-sm ms-auto"
                onClick={() => updateFilters({ search: '', category: '' })}
              >
                Clear filters
              </button>
            )}
          </div>
        </section>
      )}

      <div className="container py-4 py-lg-5" id="products">
        {hasFilters ? (
          <section>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-4">
              <div>
                <h2 className="h3 mb-1">
                  {search ? `Results for “${search}”` : `${category} products`}
                </h2>
                <p className="text-body-secondary mb-0">
                  {productsQuery.isFetching
                    ? 'Searching the catalogue…'
                    : `${filteredProducts.length} product${
                        filteredProducts.length === 1 ? '' : 's'
                      } found`}
                </p>
              </div>
              <Link to="/" className="btn btn-outline-secondary btn-sm">
                Back to home
              </Link>
            </div>

            {productsQuery.isLoading || productsQuery.isFetching ? (
              <ProductGridSkeleton count={4} />
            ) : productsQuery.isError ? (
              <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                <span>
                  {getErrorMessage(
                    productsQuery.error,
                    'Unable to load products.',
                  )}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => productsQuery.refetch()}
                >
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <h3 className="h5">No products found</h3>
                  <p className="text-body-secondary mb-3">
                    Try a different search term or category.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => updateFilters({ search: '', category: '' })}
                  >
                    Browse all products
                  </button>
                </div>
              </div>
            ) : (
              <ProductGrid products={filteredProducts} />
            )}
          </section>
        ) : latestProducts.length === 0 ? (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <h2 className="h5">No products available yet</h2>
              <p className="text-body-secondary mb-0">
                New products will appear here as soon as they are added to the
                store.
              </p>
            </div>
          </div>
        ) : (
          <>
            {featuredProducts.length > 0 && (
              <section className="mb-5">
                <div className="d-flex justify-content-between align-items-end mb-4">
                  <div>
                    <h2 className="h3 mb-1">Featured products</h2>
                    <p className="text-body-secondary mb-0">
                      Handpicked favourites from the current collection.
                    </p>
                  </div>
                  <Link to="/cart" className="btn btn-outline-secondary btn-sm">
                    View Cart
                  </Link>
                </div>
                <ProductGrid products={featuredProducts} />
              </section>
            )}

            <section>
              <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                  <h2 className="h3 mb-1">Latest arrivals</h2>
                  <p className="text-body-secondary mb-0">
                    Explore everything currently available in the store.
                  </p>
                </div>
              </div>
              <ProductGrid products={latestProducts} />
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export default Home
