import { useState } from 'react'
import clsx from 'clsx'

function ProductImage({ src, alt, className, ...rest }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const hasFailed = Boolean(src) && failedSrc === src

  if (!src || hasFailed) {
    return (
      <div
        className={clsx(
          'bg-body-secondary d-flex align-items-center justify-content-center text-body-secondary',
          className,
        )}
        role="img"
        aria-label={alt || 'Product image unavailable'}
      >
        <span className="small">No image</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      {...rest}
    />
  )
}

export default ProductImage
