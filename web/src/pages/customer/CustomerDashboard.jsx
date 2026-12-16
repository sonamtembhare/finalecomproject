import { useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import { useCustomerMeQuery } from '../../redux/services/auth.service'

function CustomerDashboard() {
  const user = useSelector((state) => state.customerAuth.user)
  const { isLoading } = useCustomerMeQuery(undefined, { skip: !user })
  const navigate = useNavigate()

  if (!user) {
    return <Navigate to="/customer/login" replace />
  }

  if (isLoading) {
    return <div className="container py-5">Loading...</div>
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4">Customer Dashboard</h1>

      <p>{user.name}</p>
      <p>{user.email}</p>

      <button
        type="button"
        className="btn btn-primary w-100 mt-3"
        onClick={() => navigate('/customer/orders')}
      >
        View Order History
      </button>
      <button
        type="button"
        className="btn btn-outline-primary w-100 mt-2"
        onClick={() => navigate('/customer/profile')}
      >
        Edit Profile
      </button>
    </div>
  )
}

export default CustomerDashboard
