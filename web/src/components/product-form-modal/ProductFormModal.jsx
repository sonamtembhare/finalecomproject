import { useCallback, useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import BootstrapModal from '../bootstrap-modal/BootstrapModal'
import {
  useCreateProductMutation,
  useModifyProductMutation,
} from '../../redux/services/admin.service'

const genderOptions = ['Male', 'Female']

const isFile = (value) =>
  typeof File !== 'undefined' && value instanceof File
const isFileList = (value) =>
  typeof FileList !== 'undefined' && value instanceof FileList

const getSelectedFile = (value) => {
  if (isFile(value)) {
    return value
  }

  if (isFileList(value)) {
    return value.item(0) ?? null
  }

  return null
}

const hasHeroImage = (value) =>
  getSelectedFile(value) !== null ||
  (typeof value === 'string' && value.trim().length > 0)

const productSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  price: z
    .number({ error: 'Price is required' })
    .positive('Price must be greater than 0'),
  size: z.string().trim().min(1, 'Size is required'),
  color: z.string().trim().min(1, 'Color is required'),
  gender: z.enum(genderOptions, { error: 'Gender is required' }),
  stock: z
    .number({ error: 'Stock is required' })
    .int('Stock must be a whole number')
    .min(0, 'Stock cannot be negative'),
  category: z.string().trim().min(1, 'Category is required'),
  material: z.string().trim().min(1, 'Material is required'),
  brand: z.string().trim().min(1, 'Brand is required'),
  hero: z
    .custom(hasHeroImage, 'Product image is required')
    .refine((value) => {
      const file = getSelectedFile(value)
      return !file || file.type.startsWith('image/')
    }, 'Please select a valid image file'),
})

const emptyValues = {
  name: '',
  price: '',
  size: '',
  color: '',
  gender: '',
  stock: '',
  category: '',
  material: '',
  brand: '',
  hero: '',
}

const getDefaultValues = (product) => {
  if (!product) {
    return emptyValues
  }

  return {
    name: product.name ?? '',
    price: product.price ?? '',
    size: product.size ?? '',
    color: product.color ?? '',
    gender: product.gender ?? '',
    stock: product.stock ?? '',
    category: product.category ?? '',
    material: product.material ?? '',
    brand: product.brand ?? '',
    hero: product.images ?? '',
  }
}

function FieldError({ error }) {
  return error ? <div className="invalid-feedback">{error.message}</div> : null
}

function ProductFormModal({ show, mode, product, onClose }) {
  const [createProduct, { isLoading: isCreating }] =
    useCreateProductMutation()
  const [modifyProduct, { isLoading: isUpdating }] =
    useModifyProductMutation()
  const isPending = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: emptyValues,
  })

  const fileInputRef = useRef(null)
  const objectUrlRef = useRef('')
  const submittingRef = useRef(false)
  const heroField = register('hero')
  const registerHeroRef = heroField.ref
  const heroValue = useWatch({ control, name: 'hero' })
  const [selectedImage, setSelectedImage] = useState(null)
  const [failedPreviewUrl, setFailedPreviewUrl] = useState(null)

  const fallbackHero = mode === 'edit' ? product?.images ?? '' : ''
  const previewUrl =
    selectedImage?.url ||
    (typeof heroValue === 'string' ? heroValue : '')
  const showPreview = Boolean(previewUrl) && failedPreviewUrl !== previewUrl

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
        objectUrlRef.current = ''
      }
    }
  }, [])

  useEffect(() => {
    if (!show) {
      return
    }

    reset(getDefaultValues(product))

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [show, mode, product, reset])

  const clearSelectedImage = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = ''
    }

    setSelectedImage(null)
    setValue('hero', fallbackHero)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClose = () => {
    clearSelectedImage()
    onClose()
  }

  const handleHeroChange = (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      clearSelectedImage()
      return
    }

    if (!file.type.startsWith('image/')) {
      clearSelectedImage()
      setError('hero', {
        type: 'manual',
        message: 'Please select a valid image file',
      })
      return
    }

    // Let react-hook-form read the native FileList itself. Calling
    // setValue with a File would clear the file input, and the next
    // blur would then overwrite the form value with an empty FileList.
    heroField.onChange(event)

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const objectUrl = URL.createObjectURL(file)
    objectUrlRef.current = objectUrl
    setSelectedImage({ url: objectUrl })
    setFailedPreviewUrl(null)
    clearErrors('hero')
  }

  const handleHeroBlur = (event) => {
    // Without a selected file RHF would replace the current image URL
    // (edit mode) with an empty FileList, so only sync when files exist.
    if (event.target.files?.length) {
      heroField.onBlur(event)
    }
  }

  const setHeroInputRef = useCallback(
    (element) => {
      registerHeroRef(element)
      fileInputRef.current = element
    },
    [registerHeroRef],
  )

  const onSubmit = async (values) => {
    if (submittingRef.current) {
      return
    }

    submittingRef.current = true

    const formData = new FormData()
    formData.append('name', values.name)
    formData.append('price', values.price)
    formData.append('size', values.size)
    formData.append('color', values.color)
    formData.append('gender', values.gender)
    formData.append('stock', values.stock)
    formData.append('category', values.category)
    formData.append('material', values.material)
    formData.append('brand', values.brand)

    const heroFile = getSelectedFile(values.hero)
    if (heroFile) {
      formData.append('hero', heroFile)
    }

    try {
      if (mode === 'edit' && product?.id) {
        await modifyProduct({ id: product.id, productData: formData }).unwrap()
        toast.success('Product updated successfully')
      } else {
        await createProduct(formData).unwrap()
        toast.success('Product created successfully')
      }

      clearSelectedImage()
      reset(emptyValues)
      onClose()
    } catch (error) {
      toast.error(
        error?.data?.message ||
          (mode === 'edit'
            ? 'Unable to update the product'
            : 'Unable to create the product'),
      )
    } finally {
      submittingRef.current = false
    }
  }

  const handleFormSubmit = (event) => {
    event.preventDefault()
    return handleSubmit(onSubmit)(event)
  }

  const submitDisabled = isSubmitting || isPending
  const submitLabel =
    mode === 'edit' ? 'Update Product' : 'Create Product'

  return (
    <BootstrapModal
      show={show}
      onClose={handleClose}
      labelledBy="product-form-modal-title"
      dialogClassName="modal-lg modal-dialog-centered modal-dialog-scrollable"
    >
      <form
        className="modal-content"
        onSubmit={handleFormSubmit}
        noValidate
      >
        <div className="modal-header">
          <h2 className="modal-title fs-5" id="product-form-modal-title">
            {mode === 'edit' ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Close"
            onClick={handleClose}
            disabled={submitDisabled}
          />
        </div>

        <div className="modal-body">
          <div className="row g-3">
            <div className="col-12">
              <label htmlFor="product-name" className="form-label">
                Name
              </label>
              <input
                id="product-name"
                type="text"
                className={clsx(
                  'form-control',
                  errors.name && 'is-invalid',
                )}
                placeholder="Product name"
                {...register('name')}
              />
              <FieldError error={errors.name} />
            </div>

            <div className="col-12">
              <label htmlFor="product-hero" className="form-label">
                Product Image
              </label>
              <input
                id="product-hero"
                type="file"
                accept="image/*"
                {...heroField}
                ref={setHeroInputRef}
                className={clsx(
                  'form-control',
                  errors.hero && 'is-invalid',
                )}
                onChange={handleHeroChange}
                onBlur={handleHeroBlur}
              />
              <FieldError error={errors.hero} />
              {mode === 'edit' && !selectedImage && (
                <div className="form-text">
                  Leave empty to keep the current image.
                </div>
              )}

              <div className="mt-3">
                {showPreview ? (
                  <img
                    src={previewUrl}
                    alt="Product preview"
                    width="160"
                    height="160"
                    className="img-thumbnail object-fit-cover"
                    onError={() => setFailedPreviewUrl(previewUrl)}
                  />
                ) : (
                  <div
                    className="border rounded bg-body-secondary d-flex align-items-center justify-content-center text-body-secondary text-center p-2"
                    style={{ width: '160px', height: '160px' }}
                  >
                    <span className="small">No image selected</span>
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <label htmlFor="product-price" className="form-label">
                Price
              </label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="1"
                className={clsx(
                  'form-control',
                  errors.price && 'is-invalid',
                )}
                placeholder="0"
                {...register('price', { valueAsNumber: true })}
              />
              <FieldError error={errors.price} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-stock" className="form-label">
                Stock
              </label>
              <input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                className={clsx(
                  'form-control',
                  errors.stock && 'is-invalid',
                )}
                placeholder="0"
                {...register('stock', { valueAsNumber: true })}
              />
              <FieldError error={errors.stock} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-size" className="form-label">
                Size
              </label>
              <input
                id="product-size"
                type="text"
                className={clsx(
                  'form-control',
                  errors.size && 'is-invalid',
                )}
                placeholder="e.g. M, L, XL"
                {...register('size')}
              />
              <FieldError error={errors.size} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-color" className="form-label">
                Color
              </label>
              <input
                id="product-color"
                type="text"
                className={clsx(
                  'form-control',
                  errors.color && 'is-invalid',
                )}
                placeholder="e.g. Black"
                {...register('color')}
              />
              <FieldError error={errors.color} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-gender" className="form-label">
                Gender
              </label>
              <select
                id="product-gender"
                className={clsx(
                  'form-select',
                  errors.gender && 'is-invalid',
                )}
                {...register('gender')}
              >
                <option value="">Select gender</option>
                {genderOptions.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </select>
              <FieldError error={errors.gender} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-category" className="form-label">
                Category
              </label>
              <input
                id="product-category"
                type="text"
                className={clsx(
                  'form-control',
                  errors.category && 'is-invalid',
                )}
                placeholder="e.g. Clothing"
                {...register('category')}
              />
              <FieldError error={errors.category} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-material" className="form-label">
                Material
              </label>
              <input
                id="product-material"
                type="text"
                className={clsx(
                  'form-control',
                  errors.material && 'is-invalid',
                )}
                placeholder="e.g. Cotton"
                {...register('material')}
              />
              <FieldError error={errors.material} />
            </div>

            <div className="col-md-6">
              <label htmlFor="product-brand" className="form-label">
                Brand
              </label>
              <input
                id="product-brand"
                type="text"
                className={clsx(
                  'form-control',
                  errors.brand && 'is-invalid',
                )}
                placeholder="e.g. Levi's"
                {...register('brand')}
              />
              <FieldError error={errors.brand} />
            </div>

          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClose}
            disabled={submitDisabled}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitDisabled}
          >
            {submitDisabled && (
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
            )}
            {submitDisabled ? 'Saving…' : submitLabel}
          </button>
        </div>
      </form>
    </BootstrapModal>
  )
}

export default ProductFormModal
