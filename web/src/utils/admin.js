export const CUSTOMER_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'blocked', label: 'Blocked' },
]

export const ORDER_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'placed', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const ORDER_STATUS_BADGES = {
  placed: 'text-bg-warning',
  confirmed: 'text-bg-info',
  processing: 'text-bg-primary',
  shipped: 'text-bg-secondary',
  'out-for-delivery': 'text-bg-info',
  delivered: 'text-bg-success',
  cancelled: 'text-bg-danger',
}

export const getCustomerStatusBadgeClass = (status) =>
  status === 'blocked' ? 'text-bg-danger' : 'text-bg-success'

export const getOrderStatusBadgeClass = (status) =>
  ORDER_STATUS_BADGES[status] ?? 'text-bg-secondary'

export const getCustomerStatusLabel = (status) =>
  status === 'blocked' ? 'Blocked' : 'Active'

const ORDER_STATUS_LABELS = Object.fromEntries(
  ORDER_STATUS_OPTIONS.filter((option) => option.value).map((option) => [
    option.value,
    option.label,
  ]),
)

export const getOrderStatusLabel = (status) =>
  ORDER_STATUS_LABELS[status] ?? status ?? 'Unknown'
