import { useMemo } from 'react'
import PieChartWrapper from '../../../shared/charts/PieChartWrapper'
import type { CategoryItem } from '../../../types/api'

interface CategoryPieChartProps {
  data: CategoryItem[]
}

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const chartData = useMemo(
    () => data.map((item) => ({ name: item.category, value: item.count })),
    [data],
  )

  return <PieChartWrapper data={chartData} title="Distribución por Categoría" />
}
