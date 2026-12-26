import { useEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  open: boolean
  onClose: () => void
  label: string
  className: string
  children: ReactNode
}

/**
 * Bọc <dialog> gốc: bấm ra ngoài hoặc phím Esc đều đóng. Không đặt padding trên chính <dialog>.
 * Phải nhấn và thả chuột đều ở ngoài mới tính, để kéo chuột chọn chữ lỡ ra tới ngoài thì hộp thoại không đóng.
 */
export function Dialog({ open, onClose, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onClose={onClose}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget
      }}
      onPointerUp={(event) => {
        pressedOutside.current &&= event.target === event.currentTarget
      }}
      onClick={() => {
        if (pressedOutside.current) onClose()
        pressedOutside.current = false
      }}
    >
      {children}
    </dialog>
  )
}
