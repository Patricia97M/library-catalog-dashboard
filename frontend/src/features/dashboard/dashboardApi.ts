import { baseApi } from '../../api/baseApi'
import type { DashboardKPIs, KPIFilters } from '../../types/api'

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getKPIs: builder.query<DashboardKPIs, KPIFilters | void>({
      query: (filters) => {
        const params = new URLSearchParams()
        if (filters) {
          if (filters.author) params.set('author', filters.author)
          if (filters.category) params.set('category', filters.category)
          if (filters.priceMin !== undefined) {
            params.set('priceMin', String(filters.priceMin))
          }
          if (filters.priceMax !== undefined) {
            params.set('priceMax', String(filters.priceMax))
          }
        }
        const queryString = params.toString()
        return `/dashboard/kpis${queryString ? `?${queryString}` : ''}`
      },
      providesTags: ['Dashboard'],
    }),
  }),
})

export const { useGetKPIsQuery } = dashboardApi
