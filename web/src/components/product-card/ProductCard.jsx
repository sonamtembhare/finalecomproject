import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import ProductImage from '../product-image/ProductImage'
import { useAddCartItemMutation } from '../../redux/services/public.service'
import { formatPrice, getErrorMessage } from '../../utils/format'

function ProductCard({ product }) {
  const [addCartItem, { isLoading }] = useAddCartItemMutation()
  const isAvailable = product.isAvailable ?? product.stock > 0

  const handleAddToCart = async () => {
    try {
      await addCartItem({ productId: product.id, qty: 1 }).unwrap()
      toast.success(`${product.name} added to cart`)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to add this product to the cart'))
    }
  }

  return (
    <article className="card product-card h-100 border-0 shadow-sm">
      <Link
        to={`/products/${product.id}`}
        className="text-decoration-none"
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          src={product.images}
          alt={product.name}
          className="card-img-top product-card__image"
        />
      </Link>
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
          <span className="badge text-bg-light border text-truncate">
            {product.category}
          </span>
          <span
            className={clsx(
              'badge',
              isAvailable ? 'text-bg-success' : 'text-bg-secondary',
            )}
          >
            {isAvailable ? 'In stock' : 'Out of stock'}
          </span>
        </div>

        <h3 className="h6 card-title mb-1">
          <Link
            to={`/products/${product.id}`}
            className="text-body text-decoration-none"
          >
            {product.name}
          </Link>
        </h3>
        <p className="small text-body-secondary mb-2">{product.brand}</p>
        <p className="fw-semibold fs-5 mb-3">{formatPrice(product.price)}</p>

        <div className="mt-auto d-flex gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm flex-grow-1"
            onClick={handleAddToCart}
            disabled={!isAvailable || isLoading}
          >
            {isLoading ? 'Adding…' : 'Add to Cart'}
          </button>
          <Link
            to={`/products/${product.id}`}
            className="btn btn-outline-secondary btn-sm"
            aria-label={`View ${product.name} details`}
          >
            View
          </Link>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
