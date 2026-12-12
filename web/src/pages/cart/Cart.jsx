import { useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import ProductImage from '../../components/product-image/ProductImage'
import {
  useClearCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from '../../redux/services/public.service'
import { formatPrice, getErrorMessage } from '../../utils/format'

function CartSkeleton() {
  return (
    <main className="container py-4 py-lg-5 placeholder-glow">
      <p className="placeholder col-3 fs-2 mb-4" />
      <div className="row g-4">
        <div className="col-lg-8">
          {[1, 2].map((item) => (
            <div className="card border-0 shadow-sm mb-3" key={item}>
              <div className="card-body">
                <div className="row g-3 align-items-center">
                  <div className="col-3 col-md-2">
                    <div className="placeholder rounded w-100 cart-item__image" />
                  </div>
                  <div className="col-9 col-md-4">
                    <p className="placeholder col-9 mb-2" />
                    <p className="placeholder col-5 mb-0" />
                  </div>
                  <div className="col-6 col-md-2">
                    <p className="placeholder col-8 mb-0" />
                  </div>
                  <div className="col-6 col-md-4">
                    <p className="placeholder col-7 ms-auto mb-0" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="placeholder col-6 fs-5" />
              <p className="placeholder col-12" />
              <p className="placeholder col-12" />
              <p className="placeholder col-8" />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function SummaryRow({ label, value, emphasis = false }) {
  return (
    <div
      className={clsx(
        'd-flex justify-content-between gap-3',
        emphasis ? 'fw-semibold fs-5 pt-2' : 'small',
      )}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function Cart() {
  const cartQuery = useGetCartQuery()
  const [updateCartItem] = useUpdateCartItemMutation()
  const [removeCartItem] = useRemoveCartItemMutation()
  const [clearCart] = useClearCartMutation()
  const [pendingProductId, setPendingProductId] = useState(null)

  const cart = cartQuery.data?.result
  const items = cart?.items ?? []
  const summary = cart?.summary
  const hasUnavailable = items.some((item) => !item.isAvailable)

  const runItemAction = async (productId, action, successMessage) => {
    if (pendingProductId !== null) {
      return
    }
    setPendingProductId(productId)
    try {
      await action().unwrap()
      if (successMessage) {
        toast.success(successMessage)
      }
    } catch (actionError) {
      toast.error(getErrorMessage(actionError, 'Unable to update the cart'))
    } finally {
      setPendingProductId(null)
    }
  }

  const changeQty = (item, nextQty) => {
    if (nextQty < 1 || nextQty > item.stock) {
      return
    }
    runItemAction(item.productId, () =>
      updateCartItem({ id: item.productId, qty: nextQty }),
    )
  }

  const handleRemove = (item) =>
    runItemAction(
      item.productId,
      () => removeCartItem(item.productId),
      `${item.name} removed from cart`,
    )

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your cart?')) {
      return
    }
    try {
      await clearCart().unwrap()
      toast.success('Cart cleared')
    } catch (clearError) {
      toast.error(getErrorMessage(clearError, 'Unable to clear the cart'))
    }
  }

  if (cartQuery.isLoading) {
    return <CartSkeleton />
  }

  if (cartQuery.isError) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>{getErrorMessage(cartQuery.error, 'Unable to load your cart.')}</span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => cartQuery.refetch()}
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  if (items.length === 0) {
    return (
      <main className="container py-5">
        <div className="card border-0 shadow-sm">
          <div className="card-body text-center py-5">
            <h1 className="h3 mb-2">Your cart is empty</h1>
            <p className="text-body-secondary mb-4">
              Browse the store and add a few favourites to get started.
            </p>
            <Link to="/" className="btn btn-primary btn-lg">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="container py-4 py-lg-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Shopping Cart</h1>
          <p className="text-body-secondary mb-0">
            {summary?.itemCount} item{summary?.itemCount === 1 ? '' : 's'} in
            your cart
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm"
          onClick={handleClear}
        >
          Clear Cart
        </button>
      </div>

      {hasUnavailable && (
        <div className="alert alert-warning">
          Some items are no longer available in the requested quantity. Adjust
          the quantities below before checking out.
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <ul className="list-group list-group-flush">
              {items.map((item) => {
                const pending = pendingProductId === item.productId
                return (
                  <li className="list-group-item py-3" key={item.productId}>
                    <div className="row g-3 align-items-center">
                      <div className="col-4 col-md-2">
                        <Link to={`/products/${item.productId}`}>
                          <ProductImage
                            src={item.images}
                            alt={item.name}
                            className="rounded w-100 cart-item__image object-fit-cover"
                          />
                        </Link>
                      </div>

                      <div className="col-8 col-md-4">
                        <h2 className="h6 mb-1">
                          <Link
                            to={`/products/${item.productId}`}
                            className="text-body text-decoration-none"
                          >
                            {item.name}
                          </Link>
                        </h2>
                        <p className="small text-body-secondary mb-1">
                          Unit price: {formatPrice(item.price)}
                        </p>
                        {!item.isAvailable && (
                          <p className="small text-danger mb-0">
                            {item.stock > 0
                              ? `Only ${item.stock} available`
                              : 'Out of stock'}
                          </p>
                        )}
                      </div>

                      <div className="col-6 col-md-3">
                        <div className="input-group input-group-sm cart-quantity">
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => changeQty(item, item.qty - 1)}
                            disabled={pending || item.qty <= 1}
                          >
                            −
                          </button>
                          <span
                            className="form-control text-center bg-white"
                            aria-live="polite"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => changeQty(item, item.qty + 1)}
                            disabled={pending || item.qty >= item.stock}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="col-6 col-md-3">
                        <div className="d-flex flex-column align-items-end gap-2">
                          <span className="fw-semibold">
                            {formatPrice(item.lineTotal)}
                          </span>
                          <button
                            type="button"
                            className="btn btn-link btn-sm text-danger p-0"
                            onClick={() => handleRemove(item)}
                            disabled={pending}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          <Link to="/" className="btn btn-outline-secondary mt-3">
            Continue Shopping
          </Link>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Order Summary</h2>
              <div className="d-flex flex-column gap-2">
                <SummaryRow label="Subtotal" value={formatPrice(summary?.subtotal)} />
                <SummaryRow
                  label="Discount"
                  value={`− ${formatPrice(summary?.discount)}`}
                />
                <SummaryRow label="Tax" value={formatPrice(summary?.tax)} />
                <SummaryRow
                  label="Shipping"
                  value={
                    !summary?.shipping ? 'Free' : formatPrice(summary.shipping)
                  }
                />
                <hr className="my-2" />
                <SummaryRow
                  label="Total"
                  value={formatPrice(summary?.total)}
                  emphasis
                />
              </div>

              <p className="small text-body-secondary mt-3">
                Prices and totals are calculated by the store and confirmed
                again when your order is placed.
              </p>

              {hasUnavailable ? (
                <button
                  type="button"
                  className="btn btn-primary btn-lg w-100"
                  disabled
                >
                  Proceed to Checkout
                </button>
              ) : (
                <Link to="/order" className="btn btn-primary btn-lg w-100">
                  Proceed to Checkout
                </Link>
              )}
              <p className="small text-body-secondary text-center mt-2 mb-0">
                No online payment is processed by this store.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Cart
