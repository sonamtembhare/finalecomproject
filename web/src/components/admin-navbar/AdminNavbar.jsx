import { Link, NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { useAdminLogoutMutation } from '../../redux/services/auth.service'
import { useSelector } from 'react-redux'

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/product', label: 'Products' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/', label: 'View Site', end: true },
  // { to: '/login', label: 'Logout' },
]

function AdminNavbar() {
  const [adminLogout] = useAdminLogoutMutation()
  const { user } = useSelector((state) => state.auth)//usecontext hook to get the state from redux store
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/admin/dashboard">
          Ecom Admin
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#admin-navbar"
          aria-controls="admin-navbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="admin-navbar">
          <ul className="navbar-nav ms-auto">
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
          </ul>

          <div className="dropdown">
            <button className="btn btn-light dropdown-toggle" type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" >
              {user && user.name}
            </button>
            <ul className="dropdown-menu">
              <li><a className="dropdown-item" href="#">Action</a></li>
              <li><a className="dropdown-item" href="#">Another action</a></li>
              <li><button className="dropdown-item text-danger" type="button" onClick={() => adminLogout()}>
                Logout
              </button></li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default AdminNavbar
