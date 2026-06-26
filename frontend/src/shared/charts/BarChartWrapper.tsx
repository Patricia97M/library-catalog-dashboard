import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

export interface BarChartWrapperProps {
  data: { name: string; value: number }[]
  title: string
  color?: string
  height?: number
  emptyMessage?: string
}

export default function BarChartWrapper({
  data,
  title,
  color = '#3b82f6',
  height = 300,
  emptyMessage = 'No hay datos disponibles para este gráfico.',
}: BarChartWrapperProps) {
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
            <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 30px rgba(15,23,42,0.08)',
                }}
              />
              <Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="px-6 text-center">
            <p className="text-sm font-medium text-slate-700">{emptyMessage}</p>
            <p className="mt-1 text-xs text-slate-500">
              Cuando existan valores, la barra se mostrará automáticamente.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
