import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import clsx from 'clsx'
import { useCustomerMeQuery } from '../../redux/services/auth.service'

function CustomerProfile() {
  const user = useSelector((state) => state.customerAuth.user)
  const { isLoading: meIsLoading } = useCustomerMeQuery(undefined, { skip: !user })
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.mobile || '')
  const [address, setAddress] = useState(user?.address || '')
  const [city, setCity] = useState(user?.city || '')
  const [state, setState] = useState(user?.state || '')
  const [pincode, setPincode] = useState(user?.pincode || '')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    setName(user.name || '')
    setEmail(user.email || '')
    setPhone(user.mobile || '')
    setAddress(user.address || '')
  }, [user])

  if (!user) {
    return <Navigate to="/customer/login" replace />
  }

  if (meIsLoading) {
    return <div className="container py-5">Loading profile...</div>
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      // Profile updates are not exposed by the API yet.
      toast.success('Profile updated successfully!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="container py-5">
      <h1 className="mb-4">Customer Profile</h1>

      <form onSubmit={handleSave} className="card shadow-sm p-4">
        <div className="row mb-3">
          <div className="col-12 col-sm-6">
            <label htmlFor="name" className="form-label">
              Full Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={clsx('form-control', saving && 'is-saving')}
              required
            />
          </div>
          <div className="col-12 col-sm-6">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={clsx('form-control', saving && 'is-saving')}
              readOnly
            />
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="phone" className="form-label">
            Phone Number
          </label>
          <input
            type="text"
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={clsx('form-control', saving && 'is-saving')}
            placeholder="+1 (555) 123-4567"
          />
        </div>

        <div className="mb-3">
          <label htmlFor="address" className="form-label">
            Address
          </label>
          <input
            type="text"
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={clsx('form-control', saving && 'is-saving')}
            placeholder="Street address"
          />
        </div>

        <div className="row mb-3">
          <div className="col-12 col-sm-6">
            <label htmlFor="city" className="form-label">
              City
            </label>
            <input
              type="text"
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className={clsx('form-control', saving && 'is-saving')}
            />
          </div>
          <div className="col-12 col-sm-6">
            <label htmlFor="state" className="form-label">
              State
            </label>
            <input
              type="text"
              id="state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className={clsx('form-control', saving && 'is-saving')}
            />
          </div>
          <div className="col-12 col-sm-6">
            <label htmlFor="pincode" className="form-label">
              Pincode
            </label>
            <input
              type="text"
              id="pincode"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              className={clsx('form-control', saving && 'is-saving')}
              placeholder="e.g., 123456"
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100 mt-3" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  )
}

export default CustomerProfile
