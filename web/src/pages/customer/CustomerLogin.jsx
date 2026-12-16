import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import clsx from 'clsx'
import { useCustomerLoginRequestOtpMutation } from '../../redux/services/auth.service'

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
})

function CustomerLogin() {
  const [customerLoginRequestOtp, { isLoading }] = useCustomerLoginRequestOtpMutation()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = async (values) => {
    try {
      await customerLoginRequestOtp(values).unwrap()
      navigate('/customer/verify-otp', { state: { email: values.email } })
      toast.success('OTP sent to your registered email address.')
    } catch (error) {
      const message = error?.data?.message || 'Unable to send OTP. Please try again.'
      toast.error(message)
    }
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-9 col-md-6 col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h4 mb-4 text-center">Customer Login</h1>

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
                    {...register('email')}
                  />
                  {errors.email && (
                    <div className="invalid-feedback">{errors.email.message}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={isLoading}
                >
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default CustomerLogin
