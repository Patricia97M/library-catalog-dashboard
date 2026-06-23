import { useMemo } from 'react'
import BarChartWrapper from '../../../shared/charts/BarChartWrapper'
import type { AgeItem } from '../../../types/api'

interface AgeHistogramChartProps {
  data: AgeItem[]
}

export default function AgeHistogramChart({ data }: AgeHistogramChartProps) {
  const chartData = useMemo(
    () =>
      data.map((item) => ({
        name: String(item.year),
        value: item.count,
      })),
    [data],
  )

  return (
    <BarChartWrapper
      data={chartData}
      title="Libros por Año de Publicación"
      color="#8b5cf6"
    />
  )
}
