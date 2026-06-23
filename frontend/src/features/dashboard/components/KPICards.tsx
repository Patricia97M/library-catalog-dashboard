import type { DashboardKPIs } from '../../../types/api'

interface KPICardsProps {
  data: DashboardKPIs
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

function DollarIcon() {
  return (
    <svg
      className="w-6 h-6 text-blue-600"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"
      />
    </svg>
  )
}

function WarningIcon() {
  return (
    <svg
      className="w-6 h-6 text-amber-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v2m0 4h.01M10.29 3.86l-8.2 14.29A1 1 0 003 20h18a1 1 0 00.86-1.49l-8.2-14.29a1 1 0 00-1.72 0z"
      />
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg
      className="w-6 h-6 text-red-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" d="M15 9l-6 6M9 9l6 6" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg
      className="w-6 h-6 text-purple-500"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
      />
    </svg>
  )
}

export default function KPICards({ data }: KPICardsProps) {
  const cards = [
    {
      label: 'Valor Total del Inventario',
      value: formatCurrency(data.totalInventoryValue),
      icon: <DollarIcon />,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    },
    {
      label: 'Stock Bajo',
      value: data.alertIndex.lowStock,
      icon: <WarningIcon />,
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
    },
    {
      label: 'Sin Stock',
      value: data.alertIndex.outOfStock,
      icon: <ErrorIcon />,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
    },
    {
      label: 'Total Alertas',
      value: data.alertIndex.total,
      icon: <BellIcon />,
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-lg border ${card.borderColor} ${card.bgColor} p-4 shadow-sm`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {card.label}
              </p>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {card.value}
              </p>
            </div>
            <div className="flex-shrink-0">{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
