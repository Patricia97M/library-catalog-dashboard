import type { ReactNode } from 'react'
import Modal from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string | ReactNode
  errorMessage?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: 'danger' | 'primary'
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function ConfirmDialog({
  open,
  title,
  message,
  errorMessage,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
  loading = false,
}: ConfirmDialogProps) {
  const confirmColors =
    confirmVariant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400'
      : 'bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500'

  return (
    <Modal open={open} onClose={onCancel} contentClassName="mx-auto max-w-md">
      <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-[0_30px_100px_rgba(15,23,42,0.25)]">
        <h2 className="mb-2 text-lg font-semibold tracking-tight text-slate-900">
          {title}
        </h2>
        <div className="mb-6 text-sm leading-6 text-slate-600">{message}</div>
        {errorMessage && (
          <div className="mb-5">
            <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow-sm">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700">
                !
              </span>
              <span className="flex-1 leading-6">{errorMessage}</span>
            </div>
          </div>
        )}
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-sm transition disabled:opacity-50 ${confirmColors}`}
          >
            {loading ? 'Procesando...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}
