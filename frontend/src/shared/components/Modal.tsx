import { createPortal } from 'react-dom'
import { useEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  contentClassName?: string
}

export default function Modal({
  open,
  onClose,
  children,
  contentClassName = '',
}: ModalProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  useEffect(() => {
    if (open) {
      contentRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        aria-label="Cerrar modal"
        onClick={onClose}
        className="absolute inset-0 w-full bg-slate-950/55 backdrop-blur-sm"
      />
      <div className="relative flex min-h-full items-center justify-center px-4 py-6">
        <div
          ref={contentRef}
          tabIndex={-1}
          className={`relative w-full focus:outline-none ${contentClassName}`}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
