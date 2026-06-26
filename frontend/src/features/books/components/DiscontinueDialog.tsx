import ConfirmDialog from '../../../shared/components/ConfirmDialog'

interface DiscontinueDialogProps {
  open: boolean
  bookTitle: string
  errorMessage?: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function DiscontinueDialog({
  open,
  bookTitle,
  errorMessage,
  onConfirm,
  onCancel,
  loading = false,
}: DiscontinueDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Descontinuar libro"
      message={
        <span>
          ¿Estás seguro de que quieres descontinuar <strong>{bookTitle}</strong>? Esta acción marcará el libro
          como descontinuado y no se puede deshacer.
        </span>
      }
      errorMessage={errorMessage}
      confirmLabel="Descontinuar"
      confirmVariant="danger"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={loading}
    />
  )
}
