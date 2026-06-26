import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'

export interface PieChartWrapperProps {
  data: { name: string; value: number }[]
  title: string
  height?: number
  emptyMessage?: string
}

const COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
  '#6366f1',
  '#84cc16',
]

export default function PieChartWrapper({
  data,
  title,
  height = 300,
  emptyMessage = 'No hay datos disponibles para este gráfico.',
}: PieChartWrapperProps) {
  const hasVisibleData = data.some((item) => Number(item.value) > 0)

  return (
    <div className="w-full">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{title}</h3>
      <div
        className="flex items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70"
        style={{ height }}
      >
        {hasVisibleData ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                innerRadius={40}
                paddingAngle={2}
              >
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 30px rgba(15,23,42,0.08)',
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span className="text-xs text-slate-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="px-6 text-center">
            <p className="text-sm font-medium text-slate-700">{emptyMessage}</p>
            <p className="mt-1 text-xs text-slate-500">
              Cuando haya registros suficientes, el grafico aparecera aqui.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
