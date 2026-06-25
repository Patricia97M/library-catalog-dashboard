import PieChartWrapper from '../../../shared/charts/PieChartWrapper'
import type { CategoryItem } from '../../../types/api'
import { selectCategoryChartData } from '../dashboardSelectors'

interface CategoryPieChartProps {
  data: CategoryItem[]
}

export default function CategoryPieChart({ data }: CategoryPieChartProps) {
  const chartData = selectCategoryChartData(data)

  return <PieChartWrapper data={chartData} title="Distribución por Categoría" />
}
