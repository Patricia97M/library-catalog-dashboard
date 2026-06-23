import ConfirmDialog from '../../../shared/components/ConfirmDialog'

interface DiscontinueDialogProps {
  open: boolean
  bookTitle: string
  onConfirm: () => void
  onCancel: () => void
  loading?: boolean
}

export default function DiscontinueDialog({
  open,
  bookTitle,
  onConfirm,
  onCancel,
  loading = false,
}: DiscontinueDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      title="Descontinuar Libro"
      message={
        <span>
          ¿Estás seguro de que querés descontinuar <strong>{bookTitle}</strong>? Esta acción marcará el
          libro como descontinuado y no se puede deshacer.
        </span>
      }
      confirmLabel="Descontinuar"
      confirmVariant="danger"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={loading}
    />
  )
}
