import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import {
  useCreateOrderMutation,
  useGetCartQuery,
} from '../../redux/services/public.service'
import { formatPrice, getErrorMessage } from '../../utils/format'

const orderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  mobile: z
    .string()
    .trim()
    .min(7, 'Phone number is required')
    .max(20, 'Phone number is too long')
    .regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number'),
  address: z
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(500, 'Address is too long'),
  gender: z.enum(['Male', 'Female'], { error: 'Select a gender' }),
})

const emptyForm = {
  name: '',
  email: '',
  mobile: '',
  address: '',
  gender: '',
}

const createIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function OrderSkeleton() {
  return (
    <main className="container py-4 py-lg-5 placeholder-glow">
      <p className="placeholder col-3 fs-2 mb-4" />
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="placeholder col-5 fs-5" />
              <p className="placeholder col-12" />
              <p className="placeholder col-12" />
              <p className="placeholder col-10" />
              <p className="placeholder col-8" />
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <p className="placeholder col-6 fs-5" />
              <p className="placeholder col-12" />
              <p className="placeholder col-12" />
              <p className="placeholder col-9" />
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

function OrderConfirmation({ order }) {
  return (
    <main className="container py-4 py-lg-5">
      <div className="alert alert-success" role="status">
        <h1 className="h4 alert-heading mb-1">Order placed successfully</h1>
        <p className="mb-0">
          Thank you{order.customerName ? `, ${order.customerName}` : ''}. Your
          order has been recorded.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <h2 className="h5 mb-0">Order {order.orderNumber}</h2>
                <span className="small text-body-secondary">
                  Order ID: {order.orderId}
                </span>
              </div>
              <span className="badge text-bg-success text-capitalize">
                {order.status}
              </span>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col" className="text-end">Qty</th>
                    <th scope="col" className="text-end">Unit Price</th>
                    <th scope="col" className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.productId}>
                      <td>
                        <Link
                          to={`/products/${item.productId}`}
                          className="text-body text-decoration-none"
                        >
                          {item.name}
                        </Link>
                      </td>
                      <td className="text-end">{item.qty}</td>
                      <td className="text-end">{formatPrice(item.price)}</td>
                      <td className="text-end">{formatPrice(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-footer bg-white small text-body-secondary">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Payment summary</h2>
              <div className="d-flex flex-column gap-2">
                <SummaryRow
                  label="Subtotal"
                  value={formatPrice(order.summary.subtotal)}
                />
                <SummaryRow
                  label="Discount"
                  value={`− ${formatPrice(order.summary.discount)}`}
                />
                <SummaryRow label="Tax" value={formatPrice(order.summary.tax)} />
                <SummaryRow
                  label="Shipping"
                  value={
                    !order.summary.shipping
                      ? 'Free'
                      : formatPrice(order.summary.shipping)
                  }
                />
                <hr className="my-2" />
                <SummaryRow
                  label="Total"
                  value={formatPrice(order.summary.total)}
                  emphasis
                />
              </div>

              <div className="alert alert-info small mt-3 mb-0">
                No online payment was taken. Payment will be arranged on
                delivery. This order is not marked as paid.
              </div>
            </div>
          </div>

          <div className="d-grid gap-2 mt-3">
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

function Order() {
  const cartQuery = useGetCartQuery()
  const [createOrder, { isLoading: isPlacing }] = useCreateOrderMutation()
  const [placedOrder, setPlacedOrder] = useState(null)
  const submittingRef = useRef(false)
  const idempotencyKeyRef = useRef('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues: emptyForm,
  })

  const cart = cartQuery.data?.result
  const items = cart?.items ?? []
  const summary = cart?.summary
  const hasUnavailable = items.some((item) => !item.isAvailable)
  const isPending = isPlacing || isSubmitting

  const onSubmit = async (values) => {
    if (submittingRef.current || placedOrder) {
      return
    }
    submittingRef.current = true
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey()
    }

    try {
      const response = await createOrder({
        customer: values,
        idempotencyKey: idempotencyKeyRef.current,
      }).unwrap()
      setPlacedOrder(response.result)
      reset(emptyForm)
      idempotencyKeyRef.current = ''
      toast.success('Order placed successfully')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (orderError) {
      toast.error(getErrorMessage(orderError, 'Unable to place your order'))
      cartQuery.refetch()
    } finally {
      submittingRef.current = false
    }
  }

  if (placedOrder) {
    return <OrderConfirmation order={placedOrder} />
  }

  if (cartQuery.isLoading) {
    return <OrderSkeleton />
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
            <h1 className="h3 mb-2">Nothing to check out</h1>
            <p className="text-body-secondary mb-4">
              Your cart is empty. Add a product before placing an order.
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
      <div className="mb-4">
        <h1 className="h3 mb-1">Checkout</h1>
        <p className="text-body-secondary mb-0">
          Enter your delivery details and review your order before placing it.
        </p>
      </div>

      {hasUnavailable && (
        <div className="alert alert-warning d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <span>
            Some cart items are no longer available in the requested quantity.
            Update your cart before placing the order.
          </span>
          <Link to="/cart" className="btn btn-outline-warning btn-sm">
            Review Cart
          </Link>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h2 className="h5 mb-3">Customer details</h2>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label htmlFor="order-name" className="form-label">
                      Full name
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      autoComplete="name"
                      className={clsx(
                        'form-control',
                        errors.name && 'is-invalid',
                      )}
                      placeholder="Jane Doe"
                      {...register('name')}
                    />
                    {errors.name && (
                      <div className="invalid-feedback">{errors.name.message}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="order-email" className="form-label">
                      Email
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      autoComplete="email"
                      className={clsx(
                        'form-control',
                        errors.email && 'is-invalid',
                      )}
                      placeholder="jane@example.com"
                      {...register('email')}
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email.message}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="order-mobile" className="form-label">
                      Phone
                    </label>
                    <input
                      id="order-mobile"
                      type="tel"
                      autoComplete="tel"
                      className={clsx(
                        'form-control',
                        errors.mobile && 'is-invalid',
                      )}
                      placeholder="+1 555 123 4567"
                      {...register('mobile')}
                    />
                    {errors.mobile && (
                      <div className="invalid-feedback">{errors.mobile.message}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="order-gender" className="form-label">
                      Gender
                    </label>
                    <select
                      id="order-gender"
                      className={clsx(
                        'form-select',
                        errors.gender && 'is-invalid',
                      )}
                      {...register('gender')}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                    {errors.gender && (
                      <div className="invalid-feedback">{errors.gender.message}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <label htmlFor="order-address" className="form-label">
                      Shipping address
                    </label>
                    <textarea
                      id="order-address"
                      rows="3"
                      autoComplete="street-address"
                      className={clsx(
                        'form-control',
                        errors.address && 'is-invalid',
                      )}
                      placeholder="Street, city, state, postal code"
                      {...register('address')}
                    />
                    {errors.address && (
                      <div className="invalid-feedback">
                        {errors.address.message}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-4">
              <div className="card-body">
                <h2 className="h5 mb-3">Payment</h2>
                <div className="alert alert-info mb-0">
                  <strong>Cash on delivery.</strong> This store has no online
                  payment integration. Placing an order does not charge your
                  card and does not mark the order as paid.
                </div>
              </div>
            </div>

            <div className="d-grid d-sm-flex justify-content-sm-end gap-2">
              <Link to="/cart" className="btn btn-outline-secondary btn-lg">
                Back to Cart
              </Link>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={isPending || hasUnavailable}
              >
                {isPending ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    />
                    Placing Order…
                  </>
                ) : (
                  'Place Order'
                )}
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h2 className="h5 mb-3">Your order</h2>
              <ul className="list-group list-group-flush mb-3">
                {items.map((item) => (
                  <li
                    className="list-group-item px-0 d-flex justify-content-between gap-3"
                    key={item.productId}
                  >
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="text-body text-decoration-none"
                      >
                        {item.name}
                      </Link>
                      <div className="small text-body-secondary">
                        {item.qty} × {formatPrice(item.price)}
                      </div>
                    </div>
                    <span className="fw-semibold">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="d-flex flex-column gap-2">
                <SummaryRow
                  label="Subtotal"
                  value={formatPrice(summary?.subtotal)}
                />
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

              <p className="small text-body-secondary mt-3 mb-0">
                Final prices, stock, and totals are validated by the store when
                the order is placed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Order
