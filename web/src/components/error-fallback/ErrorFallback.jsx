function ErrorFallback({ error, resetErrorBoundary }) {
  return (
    <div className="container py-5" role="alert">
      <div className="alert alert-danger">
        <h1 className="h4">Something went wrong</h1>
        <p className="mb-0">{error.message}</p>
      </div>
      <button className="btn btn-primary" onClick={resetErrorBoundary}>
        Try again
      </button>
    </div>
  )
}

export default ErrorFallback
