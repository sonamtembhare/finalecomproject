import { useState } from 'react'
import { toast } from 'react-toastify'
import BootstrapModal from '../bootstrap-modal/BootstrapModal'
import {
  useReadCustomerQuery,
  useUpdateCustomerStatusMutation,
} from '../../redux/services/admin.service'
import { formatDateTime, getErrorMessage } from '../../utils/format'
import {
  getCustomerStatusBadgeClass,
  getCustomerStatusLabel,
} from '../../utils/admin'

function DetailItem({ label, value, className = '' }) {
  return (
    <div className={className}>
      <dt className="small text-body-secondary mb-1">{label}</dt>
      <dd className="mb-0 fw-medium">{value || '—'}</dd>
    </div>
  )
}

function UserDetailsModal({ show, customerId, onClose }) {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useReadCustomerQuery(customerId, {
    skip: !show || !customerId,
  })
  const [updateCustomerStatus, { isLoading: isUpdating }] =
    useUpdateCustomerStatusMutation()
  const [confirming, setConfirming] = useState(false)

  const customer = data?.result
  const isBlocked = customer?.status === 'blocked'
  const nextStatus = isBlocked ? 'active' : 'blocked'

  const handleClose = () => {
    setConfirming(false)
    onClose()
  }

  const handleConfirm = async () => {
    if (!customer) {
      return
    }

    try {
      const result = await updateCustomerStatus({
        id: customer.id,
        status: nextStatus,
      }).unwrap()
      toast.success(
        result.result.status === 'blocked'
          ? 'User account blocked successfully'
          : 'User account unblocked successfully',
      )
      setConfirming(false)
    } catch (updateError) {
      toast.error(
        getErrorMessage(updateError, 'Unable to update the user account'),
      )
    }
  }

  return (
    <BootstrapModal
      show={show}
      onClose={handleClose}
      labelledBy="user-details-modal-title"
      dialogClassName="modal-lg modal-dialog-centered modal-dialog-scrollable"
    >
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title fs-5" id="user-details-modal-title">
            User Details
          </h2>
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
              Loading user details…
            </div>
          ) : isError ? (
            <div className="text-center py-4">
              <p className="text-danger mb-3">
                {getErrorMessage(error, 'Unable to load the user details.')}
              </p>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => refetch()}
              >
                Try Again
              </button>
            </div>
          ) : customer ? (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div>
                  <h3 className="h5 mb-0">{customer.name}</h3>
                  <span className="small text-body-secondary">
                    User ID: {customer.id}
                  </span>
                </div>
                <span
                  className={`badge text-capitalize ${getCustomerStatusBadgeClass(
                    customer.status,
                  )}`}
                >
                  {getCustomerStatusLabel(customer.status)}
                </span>
              </div>

              <dl className="row g-3 mb-0">
                <DetailItem
                  label="Full name"
                  value={customer.name}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Email"
                  value={customer.email}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Phone"
                  value={customer.mobile}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Gender"
                  value={customer.gender}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Registered"
                  value={formatDateTime(customer.createdAt)}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Account status"
                  value={getCustomerStatusLabel(customer.status)}
                  className="col-sm-6"
                />
                <DetailItem
                  label="Shipping address"
                  value={customer.address}
                  className="col-12"
                />
              </dl>

              <div
                className={`alert mt-3 mb-0 ${
                  isBlocked ? 'alert-danger' : 'alert-success'
                }`}
                role="status"
              >
                {isBlocked
                  ? 'This user is blocked and cannot place or view orders.'
                  : 'This user can place orders and view their orders normally.'}
              </div>

              {confirming && (
                <div className="alert alert-warning mt-3 mb-0" role="alert">
                  <p className="mb-2">
                    Are you sure you want to {isBlocked ? 'unblock' : 'block'}{' '}
                    <strong>{customer.name}</strong>?
                    {isBlocked
                      ? ' They will be able to place and view orders again.'
                      : ' They will no longer be able to place or view orders.'}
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
                      className={`btn btn-sm ${
                        isBlocked ? 'btn-success' : 'btn-danger'
                      }`}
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
                        ? 'Saving…'
                        : isBlocked
                          ? 'Confirm Unblock'
                          : 'Confirm Block'}
                    </button>
                  </div>
                </div>
              )}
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
          {customer && !confirming && (
            <button
              type="button"
              className={`btn ${isBlocked ? 'btn-success' : 'btn-danger'}`}
              onClick={() => setConfirming(true)}
              disabled={isUpdating}
            >
              {isBlocked ? 'Unblock Account' : 'Block Account'}
            </button>
          )}
        </div>
      </div>
    </BootstrapModal>
  )
}

export default UserDetailsModal
