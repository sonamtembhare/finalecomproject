import { useSelector } from 'react-redux'
import { Link, Navigate, useParams } from 'react-router-dom'
import ProductImage from '../../components/product-image/ProductImage'
import {
  useCustomerOrderQuery,
  useCustomerOrdersQuery,
} from '../../redux/services/auth.service'
import { getOrderStatusBadgeClass } from '../../utils/admin'
import {
  formatDateTime,
  formatPrice,
  getErrorMessage,
} from '../../utils/format'

function LoadingState({ label }) {
  return (
    <div className="text-center py-5">
      <span
        className="spinner-border spinner-border-sm me-2"
        role="status"
        aria-hidden="true"
      />
      {label}
    </div>
  )
}

function SummaryRow({ label, value, emphasis = false }) {
  return (
    <div
      className={
        emphasis
          ? 'd-flex justify-content-between gap-3 fw-semibold fs-5 pt-2'
          : 'd-flex justify-content-between gap-3 small'
      }
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function OrderHistoryList() {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useCustomerOrdersQuery()
  const orders = data?.result?.items ?? []

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="mb-0">Order History</h1>
        <Link to="/" className="btn btn-outline-secondary btn-sm">
          Continue shopping
        </Link>
      </div>

      {isLoading ? (
        <LoadingState label="Loading your orders…" />
      ) : isError ? (
        <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="mb-0">
            {getErrorMessage(error, 'Unable to load your orders.')}
          </span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Try Again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-5">
          <h2 className="h5">No orders yet</h2>
          <p className="text-body-secondary">
            Orders you place with this account will appear here.
          </p>
          <Link to="/" className="btn btn-primary">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Placed on</th>
                <th scope="col" className="text-end">
                  Items
                </th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Total
                </th>
                <th scope="col" className="text-end">
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId}>
                  <td>
                    <div className="fw-medium">{order.orderNumber}</div>
                    <span className="small text-body-secondary">
                      Order ID: {order.orderId}
                    </span>
                  </td>
                  <td>{formatDateTime(order.createdAt)}</td>
                  <td className="text-end">{order.itemCount}</td>
                  <td>
                    <span
                      className={`badge ${getOrderStatusBadgeClass(
                        order.status,
                      )}`}
                    >
                      {order.statusLabel}
                    </span>
                  </td>
                  <td className="text-end fw-medium">
                    {formatPrice(order.total)}
                  </td>
                  <td className="text-end">
                    <Link
                      to={`/customer/orders/${order.orderId}`}
                      className="btn btn-sm btn-outline-primary"
                      aria-label={`View ${order.orderNumber}`}
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function OrderDetail({ orderId }) {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useCustomerOrderQuery(orderId)
  const order = data?.result

  if (isLoading) {
    return (
      <div className="container py-5">
        <LoadingState label="Loading order details…" />
      </div>
    )
  }

  if (isError || !order) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="mb-0">
            {getErrorMessage(error, 'Unable to load this order.')}
          </span>
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            Try Again
          </button>
        </div>
        <Link to="/customer/orders" className="btn btn-link px-0">
          ← Back to order history
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <Link to="/customer/orders" className="btn btn-link px-0 mb-2">
        ← Back to order history
      </Link>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Order {order.orderNumber}</h1>
          <span className="small text-body-secondary">
            Placed on {formatDateTime(order.createdAt)} · Order ID:{' '}
            {order.orderId}
          </span>
        </div>
        <span
          className={`badge fs-6 ${getOrderStatusBadgeClass(order.status)}`}
        >
          {order.statusLabel}
        </span>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card">
            <div className="card-header bg-white">
              <h2 className="h6 mb-0">Items</h2>
            </div>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col" className="text-end">
                      Qty
                    </th>
                    <th scope="col" className="text-end">
                      Unit Price
                    </th>
                    <th scope="col" className="text-end">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.orderItemId}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <ProductImage
                            src={item.images}
                            alt={item.name}
                            className="rounded object-fit-cover"
                            width="44"
                            height="44"
                          />
                          <span className="fw-medium">{item.name}</span>
                        </div>
                      </td>
                      <td className="text-end">{item.qty}</td>
                      <td className="text-end">{formatPrice(item.price)}</td>
                      <td className="text-end fw-medium">
                        {formatPrice(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card mb-4">
            <div className="card-header bg-white">
              <h2 className="h6 mb-0">Summary</h2>
            </div>
            <div className="card-body d-flex flex-column gap-2">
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
                  order.summary.shipping
                    ? formatPrice(order.summary.shipping)
                    : 'Free'
                }
              />
              <hr className="my-2" />
              <SummaryRow
                label="Total"
                value={formatPrice(order.summary.total)}
                emphasis
              />
            </div>
          </div>

          <div className="card">
            <div className="card-header bg-white">
              <h2 className="h6 mb-0">Payment</h2>
            </div>
            <div className="card-body">
              <SummaryRow label="Method" value={order.paymentMethod} />
              <SummaryRow label="Status" value={order.paymentStatus} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CustomerOrders() {
  const { user } = useSelector((state) => state.customerAuth)
  const { orderId } = useParams()

  if (!user) {
    return <Navigate to="/customer/login" replace />
  }

  return orderId ? <OrderDetail orderId={orderId} /> : <OrderHistoryList />
}

export default CustomerOrders
