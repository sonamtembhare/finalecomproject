import { useState } from 'react'
import { toast } from 'react-toastify'
import {
  useReadProductQuery,
  useRemoveProductMutation,
} from '../../redux/services/admin.service'
import ProductFormModal from '../../components/product-form-modal/ProductFormModal'
import DeleteProductModal from '../../components/delete-product-modal/DeleteProductModal'

const priceFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formatPrice = (value) => {
  const price = Number(value)
  return Number.isFinite(price) ? priceFormatter.format(price) : '—'
}

function ProductThumbnail({ src, alt }) {
  const [failedSrc, setFailedSrc] = useState(null)

  if (!src || failedSrc === src) {
    return (
      <div
        className="bg-body-secondary border rounded d-flex align-items-center justify-content-center text-body-secondary"
        style={{ width: '56px', height: '56px' }}
        role="img"
        aria-label="No product image"
      >
        <span className="small">N/A</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      width="56"
      height="56"
      className="rounded object-fit-cover"
      onError={() => setFailedSrc(src)}
    />
  )
}

function AdminProduct() {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useReadProductQuery()
  const [removeProduct, { isLoading: isDeleting }] =
    useRemoveProductMutation()

  const [formModal, setFormModal] = useState({
    show: false,
    mode: 'create',
    product: null,
  })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const products = data?.result ?? []

  const openCreateModal = () => {
    setFormModal({ show: true, mode: 'create', product: null })
  }

  const openEditModal = (product) => {
    setFormModal({ show: true, mode: 'edit', product })
  }

  const closeFormModal = () => {
    setFormModal((current) => ({ ...current, show: false }))
  }

  const closeDeleteModal = () => {
    setDeleteTarget(null)
  }

  const handleDelete = async () => {
    if (!deleteTarget) {
      return
    }

    try {
      await removeProduct(deleteTarget.id).unwrap()
      toast.success('Product deleted successfully')
      setDeleteTarget(null)
    } catch (deleteError) {
      toast.error(
        deleteError?.data?.message || 'Unable to delete the product',
      )
    }
  }

  return (
    <main className="container py-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
        <div className="d-flex align-items-center gap-2">
          <h1 className="h3 mb-0">Products</h1>
          {isFetching && !isLoading && (
            <span
              className="spinner-border spinner-border-sm text-primary"
              role="status"
            >
              <span className="visually-hidden">Refreshing products…</span>
            </span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateModal}
        >
          Add Product
        </button>
      </div>

      <div className="card shadow-sm">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col">Image</th>
                <th scope="col">Name</th>
                <th scope="col">Brand</th>
                <th scope="col">Category</th>
                <th scope="col">Price</th>
                <th scope="col">Size</th>
                <th scope="col">Color</th>
                <th scope="col">Gender</th>
                <th scope="col">Stock</th>
                <th scope="col">Material</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="11" className="text-center py-5">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    />
                    Loading products…
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="11" className="text-center py-5">
                    <p className="text-danger mb-3">
                      {error?.data?.message ||
                        'Unable to load products. Please try again.'}
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm"
                      onClick={() => refetch()}
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan="11"
                    className="text-center py-5 text-body-secondary"
                  >
                    <p className="mb-2">No products found.</p>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={openCreateModal}
                    >
                      Add Product
                    </button>
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <ProductThumbnail
                        src={product.images}
                        alt={product.name}
                      />
                    </td>
                    <td className="fw-medium">{product.name}</td>
                    <td>{product.brand}</td>
                    <td>{product.category}</td>
                    <td className="text-nowrap">
                      {formatPrice(product.price)}
                    </td>
                    <td>{product.size}</td>
                    <td>{product.color}</td>
                    <td className="text-capitalize">{product.gender}</td>
                    <td>{product.stock}</td>
                    <td>{product.material}</td>
                    <td className="text-nowrap">
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openEditModal(product)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setDeleteTarget(product)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        show={formModal.show}
        mode={formModal.mode}
        product={formModal.product}
        onClose={closeFormModal}
      />

      <DeleteProductModal
        show={deleteTarget !== null}
        product={deleteTarget}
        isDeleting={isDeleting}
        onClose={closeDeleteModal}
        onConfirm={handleDelete}
      />
    </main>
  )
}

export default AdminProduct
