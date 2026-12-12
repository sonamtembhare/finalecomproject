import { useEffect, useRef } from 'react'

function BootstrapModal({
  show,
  onClose,
  labelledBy,
  dialogClassName = '',
  children,
}) {
  const modalElementRef = useRef(null)
  const modalInstanceRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const element = modalElementRef.current
    if (!element || !window.bootstrap) {
      return undefined
    }

    const modal = new window.bootstrap.Modal(element)
    modalInstanceRef.current = modal

    const handleHidden = () => onCloseRef.current?.()
    element.addEventListener('hidden.bs.modal', handleHidden)

    return () => {
      element.removeEventListener('hidden.bs.modal', handleHidden)
      modal.dispose()
      modalInstanceRef.current = null
    }
  }, [])

  useEffect(() => {
    const modal = modalInstanceRef.current
    if (!modal) {
      return
    }

    if (show) {
      modal.show()
    } else {
      modal.hide()
    }
  }, [show])

  return (
    <div
      className="modal fade"
      ref={modalElementRef}
      tabIndex="-1"
      aria-labelledby={labelledBy}
      aria-hidden="true"
    >
      <div className={`modal-dialog ${dialogClassName}`.trim()}>
        {children}
      </div>
    </div>
  )
}

export default BootstrapModal
