import { useRef } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import clsx from 'clsx'
import { useSelector } from 'react-redux'
import { useGetCartQuery } from '../../redux/services/public.service'
import { useCustomerLogoutMutation } from '../../redux/services/auth.service'

function PublicNavbar() {
  const { data } = useGetCartQuery()
  const [searchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const searchRef = useRef(null)
  const navigate = useNavigate()
  const itemCount = data?.result?.summary?.itemCount ?? 0
  const user = useSelector((state) => state.customerAuth.user)
  const [customerLogout] = useCustomerLogoutMutation()

  const handleSearch = (event) => {
    event.preventDefault()
    const value = (searchRef.current?.value ?? '').trim()
    navigate(value ? `/?search=${encodeURIComponent(value)}` : '/')
  }

  const handleCustomerLogout = async () => {
    try {
      await customerLogout().unwrap()
      navigate('/customer/login')
      toast.success('Logged out successfully')
    } catch {
      toast.error('Logout failed. Please try again.')
    }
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
                Cart
                <span className="badge rounded-pill text-bg-warning">
                  {itemCount}
                </span>
              </NavLink>
            </li>

            {user ? (
              <>
                <li className="nav-item">
                  <NavLink
                    to="/customer/orders"
                    className={({ isActive }) =>
                      clsx('nav-link', isActive && 'active')
                    }
                  >
                    Orders
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/customer/profile"
                    className={({ isActive }) =>
                      clsx('nav-link', isActive && 'active')
                    }
                  >
                    Profile
                  </NavLink>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className="nav-link btn btn-link"
                    onClick={handleCustomerLogout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <NavLink
                  to="/customer/login"
                  className={({ isActive }) =>
                    clsx('nav-link', isActive && 'active')
                  }
                >
                  Customer Login
                </NavLink>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default PublicNavbar
