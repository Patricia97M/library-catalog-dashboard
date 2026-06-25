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
      title="Stock por Formato"
      color="#10b981"
    />
  )
}
