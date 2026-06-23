import type { BookStatus } from '../../../types/api'

interface BookStatusBadgeProps {
  status: BookStatus
}

const statusConfig: Record<BookStatus, { color: string; label: string }> = {
  AVAILABLE: { color: 'bg-green-500', label: 'Disponible' },
  LOW_STOCK: { color: 'bg-yellow-500', label: 'Stock Bajo' },
  OUT_OF_STOCK: { color: 'bg-red-500', label: 'Sin Stock' },
  DISCONTINUED: { color: 'bg-gray-400', label: 'Descontinuado' },
}

export default function BookStatusBadge({ status }: BookStatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
      <span className={`inline-block w-2 h-2 rounded-full ${config.color}`} />
      {config.label}
    </span>
  )
}
