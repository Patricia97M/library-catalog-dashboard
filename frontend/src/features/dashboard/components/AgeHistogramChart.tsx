import LineChartWrapper from '../../../shared/charts/LineChartWrapper'
import type { AgeItem } from '../../../types/api'
import { selectAgeChartData } from '../dashboardSelectors'

interface AgeHistogramChartProps {
  data: AgeItem[]
}

export default function AgeHistogramChart({ data }: AgeHistogramChartProps) {
  const chartData = selectAgeChartData(data)

  return (
    <LineChartWrapper
      data={chartData}
      title="Distribución de Antigüedad"
      color="#8b5cf6"
      emptyMessage="No hay fechas de publicación suficientes para mostrar la antigüedad del catálogo."
    />
  )
}
