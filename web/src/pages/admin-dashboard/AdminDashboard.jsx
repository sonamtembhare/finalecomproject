import { Link } from 'react-router-dom'
import { useGetStatsQuery } from '../../redux/services/admin.service'
import {
  formatDateTime,
  formatPrice,
  getErrorMessage,
} from '../../utils/format'
import {
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
} from '../../utils/admin'

const quickLinks = [
  {
    to: '/admin/product',
    title: 'Products',
    description: 'Manage the product catalog.',
  },
  {
    to: '/admin/orders',
    title: 'Orders',
    description: 'Review and process customer orders.',
  },
  {
    to: '/admin/users',
    title: 'Users',
    description: 'View registered customers and manage account access.',
  },
]

const ORDER_STATUS_ORDER = [
  'placed',
  'confirmed',
  'processing',
  'shipped',
  'out-for-delivery',
  'delivered',
  'cancelled',
]

function StatCard({ label, value, hint, accent = 'primary' }) {
  return (
    <div className="col-6 col-lg">
      <div className="card h-100 shadow-sm">
        <div className="card-body">
          <p className="text-uppercase text-body-secondary small mb-1">{label}</p>
          <p className={`fs-4 fw-bold mb-1 text-${accent}`}>{value}</p>
          {hint ? <p className="small text-body-secondary mb-0">{hint}</p> : null}
        </div>
      </div>
    </div>
  )
}

function AdminDashboard() {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetStatsQuery()
  const stats = data?.result

  if (isLoading) {
    return (
      <main className="container py-5">
        <div className="d-flex align-items-center gap-2 text-body-secondary">
          <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
          Loading dashboard…
        </div>
      </main>
    )
  }

  if (isError || !stats) {
    return (
      <main className="container py-5">
        <div className="alert alert-danger" role="alert">
          {getErrorMessage(error, 'Unable to load dashboard statistics.')}
        </div>
        <button type="button" className="btn btn-outline-secondary" onClick={refetch}>
          Try again
        </button>
      </main>
    )
  }

  const { products, customers, orders, topProducts, lowStockProducts, recentOrders } =
    stats

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-0">Admin Dashboard</h1>
          <p className="text-body-secondary small mb-0">
            Live figures from the store database
            {stats.generatedAt ? ` · updated ${formatDateTime(stats.generatedAt)}` : ''}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary"
          onClick={refetch}
          disabled={isFetching}
        >
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      <div className="row g-3 mb-4">
        <StatCard
          label="Revenue"
          accent="success"
          value={`₹${formatPrice(orders.revenue)}`}
          hint={`₹${formatPrice(orders.averageOrderValue)} avg / order`}
        />
        <StatCard label="Orders" value={orders.total} hint="Order groups placed" />
        <StatCard
          label="Items sold"
          value={orders.itemsSold}
          hint="Units across all orders"
        />
        <StatCard
          label="Customers"
          value={customers.total}
          hint={`${customers.active} active · ${customers.blocked} blocked`}
        />
        <StatCard
          label="Products"
          value={products.total}
          hint={`${products.categories} categories`}
        />
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-body-secondary mb-3">
                Orders by status
              </h2>
              {orders.total === 0 ? (
                <p className="text-body-secondary mb-0">No orders yet.</p>
              ) : (
                <ul className="list-group list-group-flush">
                  {ORDER_STATUS_ORDER.map((status) => (
                    <li
                      key={status}
                      className="list-group-item d-flex justify-content-between align-items-center px-0"
                    >
                      <span
                        className={`badge ${getOrderStatusBadgeClass(status)}`}
                      >
                        {getOrderStatusLabel(status)}
                      </span>
                      <span className="fw-semibold">
                        {orders.byStatus?.[status] ?? 0}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-body-secondary mb-3">
                Inventory
              </h2>
              <div className="row g-3">
                <div className="col-6">
                  <p className="small text-body-secondary mb-0">In stock</p>
                  <p className="fs-5 fw-bold mb-0">{products.inStock}</p>
                </div>
                <div className="col-6">
                  <p className="small text-body-secondary mb-0">Out of stock</p>
                  <p className="fs-5 fw-bold mb-0 text-danger">
                    {products.outOfStock}
                  </p>
                </div>
                <div className="col-6">
                  <p className="small text-body-secondary mb-0">Low stock (≤5)</p>
                  <p className="fs-5 fw-bold mb-0 text-warning">
                    {products.lowStock}
                  </p>
                </div>
                <div className="col-6">
                  <p className="small text-body-secondary mb-0">Stock value</p>
                  <p className="fs-5 fw-bold mb-0">
                    ₹{formatPrice(products.inventoryValue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-body-secondary mb-3">
                Best sellers
              </h2>
              {topProducts.length === 0 ? (
                <p className="text-body-secondary mb-0">
                  No product sales recorded yet.
                </p>
              ) : (
                <ol className="list-group list-group-flush">
                  {topProducts.map((product) => (
                    <li
                      key={product.id}
                      className="list-group-item d-flex align-items-center gap-3 px-0"
                    >
                      {product.images ? (
                        <img
                          src={product.images}
                          alt={product.name}
                          width="44"
                          height="44"
                          className="rounded object-fit-cover"
                        />
                      ) : null}
                      <span className="flex-grow-1">
                        <span className="d-block fw-semibold">{product.name}</span>
                        <span className="small text-body-secondary">
                          {product.category}
                        </span>
                      </span>
                      <span className="text-end">
                        <span className="d-block fw-semibold">
                          {product.sold} sold
                        </span>
                        <span className="small text-body-secondary">
                          ₹{formatPrice(product.revenue)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <h2 className="h6 text-uppercase text-body-secondary mb-3">
                Needs restocking
              </h2>
              {lowStockProducts.length === 0 ? (
                <p className="text-body-secondary mb-0">
                  Every product is well stocked.
                </p>
              ) : (
                <ul className="list-group list-group-flush">
                  {lowStockProducts.map((product) => (
                    <li
                      key={product.id}
                      className="list-group-item d-flex align-items-center gap-3 px-0"
                    >
                      {product.images ? (
                        <img
                          src={product.images}
                          alt={product.name}
                          width="44"
                          height="44"
                          className="rounded object-fit-cover"
                        />
                      ) : null}
                      <span className="flex-grow-1">
                        <span className="d-block fw-semibold">{product.name}</span>
                        <span className="small text-body-secondary">
                          {product.category}
                        </span>
                      </span>
                      <span
                        className={`badge ${
                          product.stock === 0 ? 'text-bg-danger' : 'text-bg-warning'
                        }`}
                      >
                        {product.stock === 0 ? 'Out of stock' : `${product.stock} left`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h2 className="h6 text-uppercase text-body-secondary mb-3">
            Recent orders
          </h2>
          {recentOrders.length === 0 ? (
            <p className="text-body-secondary mb-0">No orders yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Order</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Placed</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.orderId}>
                      <td className="fw-semibold">{order.orderNumber}</td>
                      <td>{order.customer?.name ?? '—'}</td>
                      <td className="text-body-secondary small">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td>
                        <span
                          className={`badge ${getOrderStatusBadgeClass(order.status)}`}
                        >
                          {order.statusLabel ??
                            getOrderStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="text-end fw-semibold">
                        ₹{formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="row g-4">
        {quickLinks.map((section) => (
          <div className="col-md-4" key={section.to}>
            <Link
              to={section.to}
              className="card h-100 text-decoration-none text-body shadow-sm"
            >
              <div className="card-body">
                <h2 className="h5 card-title">{section.title}</h2>
                <p className="card-text text-body-secondary mb-0">
                  {section.description}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </main>
  )
}

export default AdminDashboard
