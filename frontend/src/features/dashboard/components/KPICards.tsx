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

export default function KPICards({ data }: KPICardsProps) {
  const cards = [
    {
      label: 'Valor Total del Inventario',
      value: formatCurrency(data.totalInventoryValue),
      icon: <DollarIcon />,
      bgColor: 'from-blue-50 to-sky-50',
      borderColor: 'border-blue-100',
    },
    {
      label: 'Indice de Alerta',
      value: data.alertIndex.total,
      icon: <WarningIcon />,
      bgColor: 'from-amber-50 to-amber-100/70',
      borderColor: 'border-amber-100',
      detail: `${data.alertIndex.lowStock} bajo stock + ${data.alertIndex.outOfStock} agotados`,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`rounded-3xl border ${card.borderColor} bg-gradient-to-br ${card.bgColor} p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)]`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {card.value}
              </p>
              {'detail' in card && (
                <p className="mt-2 text-sm font-medium text-slate-600">
                  {card.detail}
                </p>
              )}
            </div>
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/75 text-slate-800 shadow-sm">
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
