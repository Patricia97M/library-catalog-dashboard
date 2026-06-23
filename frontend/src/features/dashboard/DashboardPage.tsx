import { useState } from 'react'
import { useGetKPIsQuery } from './dashboardApi'
import KPICards from './components/KPICards'
import BookFiltersBar from './components/BookFiltersBar'
import CategoryPieChart from './components/CategoryPieChart'
import FormatBarChart from './components/FormatBarChart'
import AgeHistogramChart from './components/AgeHistogramChart'
import ErrorAlert from '../../shared/components/ErrorAlert'
import { getErrorMessage } from '../../utils/errorMessages'
import type { KPIFilters } from '../../types/api'

function Spinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
    </div>
  )
}

export default function DashboardPage() {
  const [filters, setFilters] = useState<KPIFilters | undefined>(undefined)

  const { data, error, isLoading, isError } = useGetKPIsQuery(filters)

  /* -- Render ------------------------------------------------------- */
  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Resumen del inventario, alertas y análisis.
        </p>
      </div>

      {/* Filters */}
      <BookFiltersBar filters={filters} onChange={setFilters} />

      {/* Loading state */}
      {isLoading && <Spinner />}

      {isError && !isLoading && (
        <ErrorAlert message={getErrorMessage(error, 'Error al cargar los datos del dashboard.')} />
      )}

      {/* Data */}
      {data && !isLoading && (
        <>
          {/* KPI cards */}
          <KPICards data={data} />

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <CategoryPieChart data={data.categoryDistribution} />
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <FormatBarChart data={data.formatVsStock} />
            </div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 lg:col-span-2">
              <AgeHistogramChart data={data.ageDistribution} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
