const priceFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const formatPrice = (value) => {
  const price = Number(value)
  return Number.isFinite(price) ? priceFormatter.format(price) : '—'
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

export const getErrorMessage = (error, fallback) =>
  error?.data?.message || error?.message || fallback
