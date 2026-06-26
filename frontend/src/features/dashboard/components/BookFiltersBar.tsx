import { useEffect, useState } from 'react'
import type { KPIFilters } from '../../../types/api'

interface BookFiltersBarProps {
  filters: KPIFilters | undefined
  onChange: (filters: KPIFilters | undefined) => void
}

function FilterIcon() {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 4a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.586a1 1 0 0 1-.293.707l-6.414 6.414a1 1 0 0 0-.293.707V17l-4 4v-6.586a1 1 0 0 0-.293-.707L3.293 7.293A1 1 0 0 1 3 6.586V4Z"
      />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  )
}

export default function BookFiltersBar({
  filters,
  onChange,
}: BookFiltersBarProps) {
  const [isOpen, setIsOpen] = useState(false)

  const [author, setAuthor] = useState(filters?.author ?? '')
  const [category, setCategory] = useState(filters?.category ?? '')
  const [priceMin, setPriceMin] = useState(
    filters?.priceMin !== undefined ? String(filters.priceMin) : '',
  )
  const [priceMax, setPriceMax] = useState(
    filters?.priceMax !== undefined ? String(filters.priceMax) : '',
  )

  useEffect(() => {
    setAuthor(filters?.author ?? '')
    setCategory(filters?.category ?? '')
    setPriceMin(filters?.priceMin !== undefined ? String(filters.priceMin) : '')
    setPriceMax(filters?.priceMax !== undefined ? String(filters.priceMax) : '')
  }, [filters?.author, filters?.category, filters?.priceMin, filters?.priceMax])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next: KPIFilters = {}

      if (author.trim()) next.author = author.trim()
      if (category.trim()) next.category = category.trim()
      if (priceMin !== '') next.priceMin = Number(priceMin)
      if (priceMax !== '') next.priceMax = Number(priceMax)

      const hasFilters =
        !!next.author ||
        !!next.category ||
        next.priceMin !== undefined ||
        next.priceMax !== undefined

      const current =
        filters?.author === next.author &&
        filters?.category === next.category &&
        filters?.priceMin === next.priceMin &&
        filters?.priceMax === next.priceMax

      if (!current) {
        onChange(hasFilters ? next : undefined)
      }
    }, 300)

    return () => window.clearTimeout(timer)
  }, [author, category, priceMin, priceMax, filters, onChange])

  const handleReset = () => {
    setAuthor('')
    setCategory('')
    setPriceMin('')
    setPriceMax('')
    onChange(undefined)
  }

  const hasActiveFilters =
    !!filters?.author ||
    !!filters?.category ||
    filters?.priceMin !== undefined ||
    filters?.priceMax !== undefined

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between px-4 py-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <span className="flex items-center gap-2">
          <FilterIcon />
          Filtros
          {hasActiveFilters && (
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              !
            </span>
          )}
        </span>
        {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
      </button>

      {isOpen && (
        <div className="border-t border-slate-200 px-4 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="filter-author" className="mb-1 block text-xs font-medium text-slate-500">
                Autor
              </label>
              <input
                id="filter-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Filtrar por autor..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label htmlFor="filter-category" className="mb-1 block text-xs font-medium text-slate-500">
                Categoria
              </label>
              <input
                id="filter-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filtrar por categoria..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label htmlFor="filter-price-min" className="mb-1 block text-xs font-medium text-slate-500">
                Precio min
              </label>
              <input
                id="filter-price-min"
                type="number"
                min={0}
                step={0.01}
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>

            <div>
              <label htmlFor="filter-price-max" className="mb-1 block text-xs font-medium text-slate-500">
                Precio max
              </label>
              <input
                id="filter-price-max"
                type="number"
                min={0}
                step={0.01}
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="999.99"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Limpiar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
