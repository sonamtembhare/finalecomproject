import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import ProductCard from '../../components/product-card/ProductCard'
import ProductImage from '../../components/product-image/ProductImage'
import {
  useAddCartItemMutation,
  useGetProductQuery,
} from '../../redux/services/public.service'
import { formatPrice, getErrorMessage } from '../../utils/format'

function ProductDetailsSkeleton() {
  return (
    <main className="container py-4 py-lg-5 placeholder-glow">
      <p className="placeholder col-4 mb-4" />
      <div className="row g-4 g-lg-5">
        <div className="col-lg-6">
          <div className="placeholder w-100 rounded-4 product-details__image" />
        </div>
        <div className="col-lg-6">
          <p className="placeholder col-3" />
          <p className="placeholder col-8 fs-2" />
          <p className="placeholder col-4 fs-4 mb-4" />
          <p className="placeholder col-12" />
          <p className="placeholder col-10" />
          <p className="placeholder col-7 mb-4" />
          <p className="placeholder col-5" />
        </div>
      </div>
    </main>
  )
}

function DetailsRow({ label, value }) {
  return (
    <div className="col-sm-6">
      <dt className="text-body-secondary small text-uppercase mb-1">{label}</dt>
      <dd className="mb-3">{value}</dd>
    </div>
  )
}

function ProductDetails() {
  const { id } = useParams()
  const isValidId = /^\d+$/.test(id ?? '')
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetProductQuery(id, { skip: !isValidId })
  const [addCartItem, { isLoading: isAdding }] = useAddCartItemMutation()
  const [qty, setQty] = useState(1)

  const product = data?.result?.product
  const relatedProducts = data?.result?.relatedProducts ?? []
  const stock = product?.stock ?? 0
  const isAvailable = Boolean(product?.isAvailable) && stock > 0

  useEffect(() => {
    setQty(1)
  }, [id])

  const changeQty = (next) => {
    const max = Math.max(1, stock)
    setQty(Math.min(Math.max(1, Math.trunc(next)), max))
  }

  const handleAddToCart = async () => {
    if (!product) {
      return
    }
    try {
      await addCartItem({ productId: product.id, qty }).unwrap()
      toast.success(`${qty} × ${product.name} added to cart`)
    } catch (addError) {
      toast.error(getErrorMessage(addError, 'Unable to add this product to the cart'))
    }
  }

  if (isLoading) {
    return <ProductDetailsSkeleton />
  }

  if (!isValidId || isError || !product) {
    return (
      <main className="container py-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h1 className="h4">Product not found</h1>
            <p className="text-body-secondary">
              {isError
                ? getErrorMessage(error, 'This product could not be loaded.')
                : 'The product you are looking for is unavailable.'}
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              {isError && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => refetch()}
                >
                  Try Again
                </button>
              )}
              <Link to="/" className="btn btn-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="container py-4 py-lg-5">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to={`/?category=${encodeURIComponent(product.category)}`}>
              {product.category}
            </Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row g-4 g-lg-5 align-items-start">
        <div className="col-lg-6">
          <div className="bg-body-tertiary rounded-4 p-2 p-lg-3 shadow-sm">
            <ProductImage
              src={product.images}
              alt={product.name}
              className="w-100 rounded-3 object-fit-cover product-details__image"
            />
          </div>
        </div>

        <div className="col-lg-6">
          <div className="d-flex flex-wrap gap-2 mb-3">
            <span className="badge text-bg-light border">{product.category}</span>
            <span className="badge text-bg-light border">{product.brand}</span>
            <span
              className={clsx(
                'badge',
                isAvailable ? 'text-bg-success' : 'text-bg-secondary',
              )}
            >
              {isAvailable ? 'In stock' : 'Out of stock'}
            </span>
          </div>

          <h1 className="display-6 fw-bold mb-2">{product.name}</h1>
          <p className="fs-3 fw-semibold text-primary mb-3">
            {formatPrice(product.price)}
          </p>
          <p className="text-body-secondary mb-4">{product.description}</p>

          <dl className="row mb-4">
            <DetailsRow label="Brand" value={product.brand} />
            <DetailsRow label="Category" value={product.category} />
            <DetailsRow label="Gender" value={product.gender} />
            <DetailsRow label="Material" value={product.material} />
            <DetailsRow label="Colour" value={product.color} />
            <DetailsRow label="Size" value={product.size} />
            <DetailsRow
              label="Availability"
              value={
                isAvailable
                  ? `${stock} unit${stock === 1 ? '' : 's'} in stock`
                  : 'Currently unavailable'
              }
            />
            <DetailsRow label="Product ID" value={`#${product.id}`} />
          </dl>

          <div className="card border-0 bg-body-tertiary">
            <div className="card-body">
              <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-3">
                <div>
                  <label htmlFor="product-quantity" className="form-label small">
                    Quantity
                  </label>
                  <div className="input-group product-quantity">
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-label="Decrease quantity"
                      onClick={() => changeQty(qty - 1)}
                      disabled={!isAvailable || qty <= 1}
                    >
                      −
                    </button>
                    <input
                      id="product-quantity"
                      type="number"
                      className="form-control text-center"
                      min="1"
                      max={Math.max(1, stock)}
                      value={qty}
                      onChange={(event) => changeQty(Number(event.target.value))}
                      disabled={!isAvailable}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      aria-label="Increase quantity"
                      onClick={() => changeQty(qty + 1)}
                      disabled={!isAvailable || qty >= stock}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex-grow-1 d-grid d-sm-block">
                  <button
                    type="button"
                    className="btn btn-primary btn-lg w-100"
                    onClick={handleAddToCart}
                    disabled={!isAvailable || isAdding}
                  >
                    {isAdding ? 'Adding to Cart…' : 'Add to Cart'}
                  </button>
                </div>
              </div>
              <p className="small text-body-secondary mb-0 mt-3">
                Price and availability are confirmed again during checkout.
              </p>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-5">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="h3 mb-1">Related products</h2>
              <p className="text-body-secondary mb-0">
                More items from {product.category}.
              </p>
            </div>
            <Link
              to={`/?category=${encodeURIComponent(product.category)}`}
              className="btn btn-outline-secondary btn-sm"
            >
              View category
            </Link>
          </div>
          <div className="row g-4">
            {relatedProducts.map((related) => (
              <div className="col-12 col-sm-6 col-lg-3" key={related.id}>
                <ProductCard product={related} />
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}

export default ProductDetails
