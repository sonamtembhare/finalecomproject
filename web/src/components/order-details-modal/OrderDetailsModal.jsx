import { useState } from 'react'
import { toast } from 'react-toastify'
import BootstrapModal from '../bootstrap-modal/BootstrapModal'
import ProductImage from '../product-image/ProductImage'
import {
  useReadOrderQuery,
  useUpdateOrderStatusMutation,
} from '../../redux/services/admin.service'
import { formatDateTime, formatPrice, getErrorMessage } from '../../utils/format'
import { getOrderStatusBadgeClass } from '../../utils/admin'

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

function DetailItem({ label, value }) {
  return (
    <div className="col-sm-6">
      <dt className="small text-body-secondary mb-1">{label}</dt>
      <dd className="mb-0 fw-medium">{value || '—'}</dd>
    </div>
  )
}

function OrderDetailsModal({ show, orderId, onClose }) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useReadOrderQuery(orderId, {
    skip: !show || !orderId,
  })
  const [updateOrderStatus, { isLoading: isUpdating }] =
    useUpdateOrderStatusMutation()
  const [selectedStatus, setSelectedStatus] = useState('')
  const [confirming, setConfirming] = useState(false)

  const order = data?.result
  const allowedStatuses = order?.allowedStatuses ?? []
  const selectedOption = allowedStatuses.find(
    (option) => option.value === selectedStatus,
  )

  const handleClose = () => {
    setSelectedStatus('')
    setConfirming(false)
    onClose()
  }

  const handleConfirm = async () => {
    if (!order || !selectedStatus) {
      return
    }

    try {
      const result = await updateOrderStatus({
        id: order.orderId,
        status: selectedStatus,
      }).unwrap()
      toast.success(
        `Order ${order.orderNumber} updated to ${result.result.statusLabel}`,
      )
      setSelectedStatus('')
      setConfirming(false)
    } catch (updateError) {
      toast.error(
        getErrorMessage(updateError, 'Unable to update the order status'),
      )
    }
  }

  return (
    <BootstrapModal
      show={show}
      onClose={handleClose}
      labelledBy="order-details-modal-title"
      dialogClassName="modal-xl modal-dialog-centered modal-dialog-scrollable"
    >
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <h2 className="modal-title fs-5" id="order-details-modal-title">
              Order Details
            </h2>
            {order && (
              <span className="small text-body-secondary">
                {order.orderNumber} · Order ID: {order.orderId}
              </span>
            )}
          </div>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={handleClose}
            disabled={isUpdating}
          />
        </div>

        <div className="modal-body">
          {isLoading ? (
            <div className="text-center py-5">
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              />
              Loading order details…
            </div>
          ) : isError ? (
            <div className="text-center py-4">
              <p className="text-danger mb-3">
                {getErrorMessage(error, 'Unable to load the order details.')}
              </p>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => refetch()}
              >
                Try Again
              </button>
            </div>
          ) : order ? (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                  <h3 className="h4 mb-1">{order.orderNumber}</h3>
                  <span className="text-body-secondary small">
                    Placed on {formatDateTime(order.createdAt)}
                  </span>
                </div>
                <span
                  className={`badge fs-6 ${getOrderStatusBadgeClass(
                    order.status,
                  )}`}
                >
                  {order.statusLabel}
                </span>
              </div>

              <div className="row g-4 mb-4">
                <div className="col-lg-7">
                  <div className="card h-100">
                    <div className="card-header bg-white">
                      <h4 className="h6 mb-0">Customer &amp; shipping</h4>
                    </div>
                    <div className="card-body">
                      <dl className="row g-3 mb-0">
                        <DetailItem label="Name" value={order.customer.name} />
                        <DetailItem
                          label="Email"
                          value={order.customer.email}
                        />
                        <DetailItem
                          label="Phone"
                          value={order.customer.mobile}
                        />
                        <DetailItem
                          label="Gender"
                          value={order.customer.gender}
                        />
                        <div className="col-12">
                          <dt className="small text-body-secondary mb-1">
                            Shipping address
                          </dt>
                          <dd className="mb-0 fw-medium">
                            {order.customer.address || '—'}
                          </dd>
                        </div>
                        <DetailItem
                          label="Account status"
                          value={
                            order.customer.status === 'blocked'
                              ? 'Blocked'
                              : 'Active'
                          }
                        />
                      </dl>
                    </div>
                  </div>
                </div>

                <div className="col-lg-5">
                  <div className="card h-100">
                    <div className="card-header bg-white">
                      <h4 className="h6 mb-0">Payment</h4>
                    </div>
                    <div className="card-body">
                      <dl className="row g-3 mb-0">
                        <DetailItem
                          label="Payment method"
                          value={order.paymentMethod}
                        />
                        <DetailItem
                          label="Payment status"
                          value={order.paymentStatus}
                        />
                        <div className="col-12">
                          <div className="alert alert-info small mb-0">
                            Cash on delivery only. The admin panel does not
                            record or mark this order as paid.
                          </div>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-header bg-white">
                  <h4 className="h6 mb-0">Ordered products</h4>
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
                          <td className="text-end">
                            {formatPrice(item.price)}
                          </td>
                          <td className="text-end fw-medium">
                            {formatPrice(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="card h-100">
                    <div className="card-header bg-white">
                      <h4 className="h6 mb-0">Payment summary</h4>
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
                      <SummaryRow
                        label="Tax"
                        value={formatPrice(order.summary.tax)}
                      />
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
                </div>

                <div className="col-lg-6">
                  <div className="card h-100">
                    <div className="card-header bg-white">
                      <h4 className="h6 mb-0">Order status</h4>
                    </div>
                    <div className="card-body">
                      <p className="mb-3">
                        Current status:{' '}
                        <span
                          className={`badge ${getOrderStatusBadgeClass(
                            order.status,
                          )}`}
                        >
                          {order.statusLabel}
                        </span>
                      </p>

                      {allowedStatuses.length > 0 ? (
                        <>
                          <label
                            htmlFor="order-status-select"
                            className="form-label"
                          >
                            Change status to
                          </label>
                          <select
                            id="order-status-select"
                            className="form-select mb-3"
                            value={selectedStatus}
                            onChange={(event) => {
                              setSelectedStatus(event.target.value)
                              setConfirming(false)
                            }}
                            disabled={isUpdating}
                          >
                            <option value="">Select a status</option>
                            {allowedStatuses.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>

                          {confirming && selectedOption && (
                            <div
                              className="alert alert-warning small"
                              role="alert"
                            >
                              <p className="mb-2">
                                Confirm changing {order.orderNumber} from{' '}
                                <strong>{order.statusLabel}</strong> to{' '}
                                <strong>{selectedOption.label}</strong>?
                              </p>
                              <div className="d-flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => setConfirming(false)}
                                  disabled={isUpdating}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={handleConfirm}
                                  disabled={isUpdating}
                                >
                                  {isUpdating && (
                                    <span
                                      className="spinner-border spinner-border-sm me-2"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {isUpdating
                                    ? 'Updating…'
                                    : 'Confirm Update'}
                                </button>
                              </div>
                            </div>
                          )}

                          {!confirming && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={() => setConfirming(true)}
                              disabled={!selectedStatus || isUpdating}
                            >
                              Update Status
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="text-body-secondary small mb-0">
                          This order has reached a final status. No further
                          status changes are available.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClose}
            disabled={isUpdating}
          >
            Close
          </button>
        </div>
      </div>
    </BootstrapModal>
  )
}

export default OrderDetailsModal
