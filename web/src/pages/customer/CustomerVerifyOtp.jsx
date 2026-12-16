import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import clsx from 'clsx'
import { useCustomerVerifyOtpMutation } from '../../redux/services/auth.service'

function CustomerVerifyOtp() {
  const [customerVerifyOtp, { isLoading }] = useCustomerVerifyOtpMutation()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: location.state?.email ?? '',
      otp: '',
    },
  })

  const onSubmit = async (values) => {
    try {
      await customerVerifyOtp(values).unwrap()
      navigate('/customer/dashboard')
      toast.success('Welcome! OTP verified successfully.')
    } catch (error) {
      const message = error?.data?.message || 'Invalid or expired OTP. Please try again.'
      toast.error(message)
    }
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-9 col-md-6 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h4 mb-4 text-center">Verify OTP</h1>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    className={clsx('form-control', errors.email && 'is-invalid')}
                    placeholder="customer@example.com"
                    {...register('email', { required: 'Email is required' })}
                  />
                  {errors.email && (
                    <div className="invalid-feedback">{errors.email.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="otp" className="form-label">
                    Six-digit OTP
                  </label>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    className={clsx('form-control', errors.otp && 'is-invalid')}
                    placeholder="123456"
                    {...register('otp', {
                      required: 'OTP is required',
                      pattern: {
                        value: /^\d{6}$/,
                        message: 'Enter the 6-digit OTP',
                      },
                    })}
                  />
                  {errors.otp && (
                    <div className="invalid-feedback">{errors.otp.message}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={isLoading}
                >
                  {isLoading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default CustomerVerifyOtp
