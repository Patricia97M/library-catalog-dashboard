import { useState } from "react";
import { useGetKPIsQuery } from "./dashboardApi";
import KPICards from "./components/KPICards";
import BookFiltersBar from "./components/BookFiltersBar";
import CategoryPieChart from "./components/CategoryPieChart";
import FormatBarChart from "./components/FormatBarChart";
import AgeHistogramChart from "./components/AgeHistogramChart";
import ErrorAlert from "../../shared/components/ErrorAlert";
import LoadingSpinner from "../../shared/components/LoadingSpinner";
import { getErrorMessage } from "../../utils/errorMessages";
import type { KPIFilters } from "../../types/api";

export default function DashboardPage() {
  const [filters, setFilters] = useState<KPIFilters | undefined>(undefined);

  const { data, error, isLoading, isError } = useGetKPIsQuery(filters);

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[28px] border border-slate-200/70 bg-slate-950 px-6 py-7 text-white shadow-[0_18px_60px_rgba(15,23,42,0.18)] sm:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.24),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.16),transparent_28%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Visibilidad operativa
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Dashboard
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Resumen del inventario, alertas y analisis con una presentacion
              mas editorial y menos prototipica.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-center">
            {[
              { value: "KPIs", label: "Actualizados" },
              { value: "Stock", label: "Monitoreado" },
              { value: "Libros", label: "En foco" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur min-w-32 flex-1"
              >
                <div className="text-lg font-semibold">{item.value}</div>
                <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.05)] sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Filtros
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Ajusta el analisis para ver un corte mas preciso.
            </p>
          </div>
        </div>
        <BookFiltersBar filters={filters} onChange={setFilters} />
      </section>

      {isLoading && (
        <LoadingSpinner message="Cargando metricas del dashboard..." />
      )}

      {isError && !isLoading && (
        <ErrorAlert
          message={getErrorMessage(
            error,
            "Error al cargar los datos del dashboard.",
          )}
        />
      )}

      {data && !isLoading && (
        <div className="space-y-6">
          <KPICards data={data} />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-[24px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Distribucion
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
                  Categoria vs inventario
                </h2>
              </div>
              <CategoryPieChart data={data.categoryDistribution} />
            </section>

            <section className="rounded-[24px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Mix
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
                  Formatos y stock
                </h2>
              </div>
              <FormatBarChart data={data.formatVsStock} />
            </section>

            <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)] xl:col-span-2">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Tendencia
                </p>
                <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
                  Distribucion por edad
                </h2>
              </div>
              <AgeHistogramChart data={data.ageDistribution} />
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
