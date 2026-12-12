import { useEffect, useState } from 'react'
import { useReadCustomersQuery } from '../../redux/services/admin.service'
import UserDetailsModal from '../../components/user-details-modal/UserDetailsModal'
import { formatDateTime, getErrorMessage } from '../../utils/format'
import {
  CUSTOMER_STATUS_OPTIONS,
  getCustomerStatusBadgeClass,
  getCustomerStatusLabel,
} from '../../utils/admin'

const PAGE_SIZE = 10

function AdminUser() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(0)
  const [detailsId, setDetailsId] = useState(null)

  const offset = page * PAGE_SIZE
  const { data, isLoading, isFetching, isError, error, refetch } =
    useReadCustomersQuery({
      search,
      status,
      limit: PAGE_SIZE,
      offset,
    })

  const result = data?.result
  const customers = result?.items ?? []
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
          <h1 className="h3 mb-0">Users</h1>
          {isFetching && !isLoading && (
            <span
              className="spinner-border spinner-border-sm text-primary"
              role="status"
            >
              <span className="visually-hidden">Refreshing users…</span>
            </span>
          )}
        </div>
        <span className="text-body-secondary small">
          {total} registered user{total === 1 ? '' : 's'}
        </span>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form
            className="row g-3 align-items-end"
            onSubmit={handleSearch}
          >
            <div className="col-12 col-lg-5">
              <label htmlFor="user-search" className="form-label">
                Search
              </label>
              <input
                id="user-search"
                type="search"
                className="form-control"
                placeholder="Search name, email, or phone"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>
            <div className="col-7 col-sm-5 col-lg-3">
              <label htmlFor="user-status" className="form-label">
                Account status
              </label>
              <select
                id="user-status"
                className="form-select"
                value={status}
                onChange={handleStatusChange}
              >
                {CUSTOMER_STATUS_OPTIONS.map((option) => (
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
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Phone</th>
                <th scope="col">Registered</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading && !data ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                    Loading users…
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="6" className="text-center py-5">
                    <p className="text-danger mb-3">
                      {getErrorMessage(error, 'Unable to load users.')}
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
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-5 text-body-secondary"
                  >
                    No users found
                    {search || status ? ' for the selected filters.' : '.'}
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="fw-medium">{customer.name}</td>
                    <td>{customer.email}</td>
                    <td className="text-nowrap">{customer.mobile}</td>
                    <td className="text-nowrap">
                      {formatDateTime(customer.createdAt)}
                    </td>
                    <td>
                      <span
                        className={`badge ${getCustomerStatusBadgeClass(
                          customer.status,
                        )}`}
                      >
                        {getCustomerStatusLabel(customer.status)}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        aria-label={`View ${customer.name}`}
                        onClick={() => setDetailsId(customer.id)}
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
              ? 'No users to display'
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

      <UserDetailsModal
        show={detailsId !== null}
        customerId={detailsId}
        onClose={() => setDetailsId(null)}
      />
    </main>
  )
}

export default AdminUser
