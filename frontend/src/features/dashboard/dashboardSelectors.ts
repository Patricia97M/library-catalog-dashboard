import { createSelector } from '@reduxjs/toolkit'
import type { CategoryItem, FormatStockItem, AgeItem } from '../../types/api'

export const selectCategoryChartData = createSelector(
  [(data: CategoryItem[]) => data],
  (data) => data.map((item) => ({ name: item.category, value: item.count })),
)

export const selectFormatChartData = createSelector(
  [(data: FormatStockItem[]) => data],
  (data) => data.map((item) => ({ name: item.format, value: item.totalStock })),
)

export const selectAgeChartData = createSelector(
  [(data: AgeItem[]) => data],
  (data) =>
    data.map((item) => ({
      name: String(item.year),
      value: item.count,
    })),
)
