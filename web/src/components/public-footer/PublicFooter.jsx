const currentYear = new Date().getFullYear()

function PublicFooter() {
  return (
    <footer className="bg-dark text-white-50 mt-auto">
      <div className="container py-4">
        <div className="row gy-3 align-items-center">
          <div className="col-md-6">
            <span className="navbar-brand mb-0 text-white fw-semibold">Ecom</span>
            <p className="small mb-0 mt-2">
              Quality everyday essentials. Secure checkout, transparent pricing.
            </p>
          </div>
          <div className="col-md-6">
            <div className="d-flex flex-wrap gap-3 justify-content-md-end small">
              <span>Free returns</span>
              <span>Secure checkout</span>
              <span>Support: support@ecom.example</span>
            </div>
            <p className="small mb-0 mt-2 text-md-end">
              &copy; {currentYear} Ecom. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default PublicFooter
