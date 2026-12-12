import BootstrapModal from '../bootstrap-modal/BootstrapModal'

function DeleteProductModal({
  show,
  product,
  isDeleting,
  onClose,
  onConfirm,
}) {
  return (
    <BootstrapModal
      show={show}
      onClose={onClose}
      labelledBy="delete-product-modal-title"
      dialogClassName="modal-dialog-centered"
    >
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title fs-5" id="delete-product-modal-title">
            Delete Product
          </h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={onClose}
            disabled={isDeleting}
          />
        </div>

        <div className="modal-body">
          <p className="mb-2">
            Product: <strong>{product?.name}</strong>
          </p>
          <p className="text-body-secondary mb-0">
            Are you sure you want to delete this product? This action cannot
            be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting && (
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
            )}
            {isDeleting ? 'Deleting…' : 'Delete Product'}
          </button>
        </div>
      </div>
    </BootstrapModal>
  )
}

export default DeleteProductModal
