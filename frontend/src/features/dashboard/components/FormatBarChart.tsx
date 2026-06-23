import { useMemo } from 'react'
import BarChartWrapper from '../../../shared/charts/BarChartWrapper'
import type { FormatStockItem } from '../../../types/api'

interface FormatBarChartProps {
  data: FormatStockItem[]
}

export default function FormatBarChart({ data }: FormatBarChartProps) {
  const chartData = useMemo(
    () => data.map((item) => ({ name: item.format, value: item.totalStock })),
    [data],
  )

  return (
    <BarChartWrapper
      data={chartData}
      title="Stock por Formato"
      color="#10b981"
    />
  )
}
