import { useEffect, useState } from 'react'
import { useReadOrdersQuery } from '../../redux/services/admin.service'
import OrderDetailsModal from '../../components/order-details-modal/OrderDetailsModal'
import { formatDateTime, formatPrice, getErrorMessage } from '../../utils/format'
import {
  ORDER_STATUS_OPTIONS,
  getOrderStatusBadgeClass,
} from '../../utils/admin'

const PAGE_SIZE = 10

function AdminOrder() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [detailsId, setDetailsId] = useState(null)

  const offset = page * PAGE_SIZE
  const { data, isLoading, isFetching, isError, error, refetch } =
    useReadOrdersQuery({
      search,
      status,
      limit: PAGE_SIZE,
      offset,
    })

  const result = data?.result
  const orders = result?.items ?? []
  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const currentPage = page + 1
  const rangeStart = total === 0 ? 0 : offset + 1
  const rangeEnd = Math.min(offset + PAGE_SIZE, total)

  useEffect(() => {
    if (data?.result && page > 0 && offset >= data.result.total) {
      setPage(Math.max(0, Math.ceil(data.result.total / PAGE_SIZE) - 1))
    }
  }, [data, offset, page])

  const handleSearch = (event) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(0)
  }

  const handleStatusChange = (event) => {
    setStatus(event.target.value)
    setPage(0)
  }

  const handleClear = () => {
    setSearchInput('')
    setSearch('')
    setStatus('')
    setPage(0)
  }

  return (
    <main className="container py-4 py-lg-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <h1 className="h3 mb-0">Orders</h1>
          {isFetching && !isLoading && (
            <span
              className="spinner-border spinner-border-sm text-primary"
              role="status"
            >
              <span className="visually-hidden">Refreshing orders…</span>
            </span>
          )}
        </div>
        <span className="text-body-secondary small">
          {total} order{total === 1 ? '' : 's'}
        </span>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form className="row g-3 align-items-end" onSubmit={handleSearch}>
            <div className="col-12 col-lg-5">
              <label htmlFor="order-search" className="form-label">
                Search
              </label>
              <input
                id="order-search"
                type="search"
                className="form-control"
                placeholder="Search order number, customer, email, or phone"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-7 col-sm-5 col-lg-3">
              <label htmlFor="order-status-filter" className="form-label">
                Order status
              </label>
              <select
                id="order-status-filter"
                className="form-select"
                value={status}
                onChange={handleStatusChange}
              >
                {ORDER_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-5 col-sm-7 col-lg-4 d-flex gap-2">
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleClear}
                disabled={!search && !status && !searchInput}
              >
                Clear
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Date</th>
                <th scope="col" className="text-end">
                  Total
                </th>
                <th scope="col">Payment</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && !data ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                    Loading orders…
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="7" className="text-center py-5">
                    <p className="text-danger mb-3">
                      {getErrorMessage(error, 'Unable to load orders.')}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => refetch()}
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center py-5 text-body-secondary"
                  >
                    No orders found
                    {search || status ? ' for the selected filters.' : '.'}
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.orderId}>
                    <td>
                      <div className="fw-medium">{order.orderNumber}</div>
                      <span className="small text-body-secondary">
                        ID: {order.orderId}
                      </span>
                    </td>
                    <td>
                      <div className="fw-medium">{order.customer.name}</div>
                      <span className="small text-body-secondary">
                        {order.customer.email}
                      </span>
                    </td>
                    <td className="text-nowrap">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="text-end text-nowrap fw-medium">
                      {formatPrice(order.total)}
                    </td>
                    <td>
                      <div>{order.paymentMethod}</div>
                      <span className="badge text-bg-warning">
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${getOrderStatusBadgeClass(
                          order.status,
                        )}`}
                      >
                        {order.statusLabel}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        aria-label={`View ${order.orderNumber}`}
                        onClick={() => setDetailsId(order.orderId)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="card-footer bg-white d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
          <span className="small text-body-secondary">
            {total === 0
              ? 'No orders to display'
              : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
          </span>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => setPage((current) => Math.max(0, current - 1))}
              disabled={page === 0 || isFetching}
            >
              Previous
            </button>
            <span className="small text-body-secondary">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() =>
                setPage((current) =>
                  Math.min(totalPages - 1, current + 1),
                )
              }
              disabled={page >= totalPages - 1 || isFetching}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <OrderDetailsModal
        show={detailsId !== null}
        orderId={detailsId}
        onClose={() => setDetailsId(null)}
      />
    </main>
  )
}

export default AdminOrder
