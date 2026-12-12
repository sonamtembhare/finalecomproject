---
name: Admin Dashboard Stats
description: The real-time admin statistics endpoint and the web dashboard that renders it. Use when changing admin metrics, the dashboard UI, or order/stock aggregates.
---

# Admin dashboard statistics

## Backend

`GET /admin/stats` (admin session required) is implemented by
`services/admin.service.js#getStats` and returns:

```text
products: { total, inStock, outOfStock, lowStock, categories, inventoryValue }
customers: { total, active, blocked }
orders: { total, itemsSold, revenue, averageOrderValue, byStatus }
lowStockProducts: [{ id, name, images, stock, category }]
topProducts:     [{ id, name, images, category, sold, revenue }]
recentOrders:    [ listOrders items, newest first ]
generatedAt
```

Notes:

- Orders are grouped by `(customer_id, created_id)`, matching the rest of the
  admin code. Count groups, not rows.
- Revenue and items sold exclude `cancelled` orders.
- Money is stored as an integer (minor-unit-free) and formatted in the UI.

## Frontend

- `web/src/redux/services/admin.service.js` exposes `useGetStatsQuery`
  (tag `Stats`).
- `web/src/pages/admin-dashboard/AdminDashboard.jsx` renders KPI cards, the
  status breakdown, inventory, best sellers, low-stock list, and recent orders.
- Never hard-code numbers in the dashboard.

## Verify

Sign in as admin, open `/admin/dashboard`, and confirm the figures match a
direct database count. Change a value (place or advance an order, edit stock)
and confirm the dashboard reflects it after refresh.
