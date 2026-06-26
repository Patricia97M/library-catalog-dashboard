import BarChartWrapper from '../../../shared/charts/BarChartWrapper'
import type { FormatStockItem } from '../../../types/api'
import { selectFormatChartData } from '../dashboardSelectors'

interface FormatBarChartProps {
  data: FormatStockItem[]
}

export default function FormatBarChart({ data }: FormatBarChartProps) {
  const chartData = selectFormatChartData(data)

  return (
    <BarChartWrapper
      data={chartData}
      title="Relación Formato vs Stock Real"
      color="#10b981"
      emptyMessage="No hay stock físico suficiente para mostrar la comparación por tipo de encuadernación."
    />
  )
}
