# Web instructions

React 19 + Vite + RTK Query + Bootstrap 5 (CDN). ES modules.

## Layout

```text
src/config.js                      only place that reads import.meta.env
src/redux/store.js                 configureStore
src/redux/services/*.service.js    RTK Query APIs (auth, admin, public)
src/redux/slices/*.js              local UI/session slices
src/pages/**                       route screens (home, cart, admin-*)
src/components/**                  shared UI
src/utils/**                       formatting and status helpers
```

## Conventions

- All HTTP goes through RTK Query services. `baseUrl` is `${config.API_URL}/...`
  and every service sets `credentials: 'include'` for the HttpOnly session
  cookies.
- Add a tag to `tagTypes` and provide/invalidate it so lists refresh after a
  mutation.
- The admin dashboard reads live figures from `GET /admin/stats`
  (`useGetStatsQuery`); do not hard-code counts.
- Format money with `utils/format.js`; status labels/classes with
  `utils/admin.js`.
- `config.js` is the only file that touches `import.meta.env`.

## Commands

```bash
npm run dev
npm run lint
npm run build
```
