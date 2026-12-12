import { useRef } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { useGetCartQuery } from '../../redux/services/public.service'

const links = [
  { to: '/', label: 'Home', end: true },
]

function PublicNavbar() {
  const { data } = useGetCartQuery()
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const searchRef = useRef(null)
  const navigate = useNavigate()
  const itemCount = data?.result?.summary?.itemCount ?? 0

  const handleSearch = (event) => {
    event.preventDefault()
    const value = (searchRef.current?.value ?? '').trim()
    navigate(value ? `/?search=${encodeURIComponent(value)}` : '/')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to="/">
          Ecom
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#public-navbar"
          aria-controls="public-navbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="public-navbar">
          <form
            className="d-flex mt-3 mt-lg-0 me-lg-3 public-search"
            role="search"
            onSubmit={handleSearch}
          >
            <label htmlFor="public-search-input" className="visually-hidden">
              Search products
            </label>
            <input
              key={search}
              ref={searchRef}
              id="public-search-input"
              type="search"
              className="form-control form-control-sm"
              placeholder="Search products"
              defaultValue={search}
            />
            <button className="btn btn-outline-light btn-sm ms-2" type="submit">
              Search
            </button>
          </form>

          <ul className="navbar-nav ms-auto align-items-lg-center">
            {links.map(({ to, label, end }) => (
              <li className="nav-item" key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    clsx('nav-link', isActive && 'active')
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
            <li className="nav-item">
              <NavLink
                to="/cart"
                className={({ isActive }) =>
                  clsx(
                    'nav-link d-flex align-items-center gap-2',
                    isActive && 'active',
                  )
                }
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                Cart
                <span className="badge rounded-pill text-bg-warning">
                  {itemCount}
                </span>
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  clsx('nav-link', isActive && 'active')
                }
              >
                Admin Login
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default PublicNavbar
