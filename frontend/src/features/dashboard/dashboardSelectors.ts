import { createSelector } from '@reduxjs/toolkit'
import { Format } from '../../types/api'
import type { CategoryItem, FormatStockItem, AgeItem } from '../../types/api'
import { getFormatLabel } from '../../utils/bookFormat'

export const selectCategoryChartData = createSelector(
  [(data: CategoryItem[]) => data],
  (data) => data.map((item) => ({ name: item.category, value: item.count })),
)

export const selectFormatChartData = createSelector(
  [(data: FormatStockItem[]) => data],
  (data) =>
    data
      .filter((item) => item.format === Format.HARDCOVER || item.format === Format.PAPERBACK)
      .map((item) => ({
        name: getFormatLabel(item.format),
        value: item.totalStock,
      })),
)

export const selectAgeChartData = createSelector(
  [(data: AgeItem[]) => data],
  (data) =>
    data.map((item) => ({
      name: String(item.year),
      value: item.count,
    })),
)
