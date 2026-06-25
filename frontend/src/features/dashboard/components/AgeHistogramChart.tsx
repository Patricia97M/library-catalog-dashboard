import BarChartWrapper from '../../../shared/charts/BarChartWrapper'
import type { AgeItem } from '../../../types/api'
import { selectAgeChartData } from '../dashboardSelectors'

interface AgeHistogramChartProps {
  data: AgeItem[]
}

export default function AgeHistogramChart({ data }: AgeHistogramChartProps) {
  const chartData = selectAgeChartData(data)

  return (
    <BarChartWrapper
      data={chartData}
      title="Libros por Año de Publicación"
      color="#8b5cf6"
    />
  )
}
