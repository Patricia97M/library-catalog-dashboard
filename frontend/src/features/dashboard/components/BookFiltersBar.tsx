import { useState } from 'react'
import type { KPIFilters } from '../../../types/api'

interface BookFiltersBarProps {
  filters: KPIFilters | undefined
  onChange: (filters: KPIFilters | undefined) => void
}

function FilterIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
      />
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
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

  const handleApply = () => {
    const newFilters: KPIFilters = {}
    if (author.trim()) newFilters.author = author.trim()
    if (category.trim()) newFilters.category = category.trim()
    if (priceMin !== '') newFilters.priceMin = Number(priceMin)
    if (priceMax !== '') newFilters.priceMax = Number(priceMax)

    const hasFilters =
      !!newFilters.author ||
      !!newFilters.category ||
      newFilters.priceMin !== undefined ||
      newFilters.priceMax !== undefined

    onChange(hasFilters ? newFilters : undefined)
  }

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
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
      >
          <span className="flex items-center gap-2">
            <FilterIcon />
            Filtros
            {hasActiveFilters && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-blue-500 rounded-full">
              !
            </span>
          )}
        </span>
        {isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}
      </button>

      {isOpen && (
        <div className="border-t border-gray-200 px-4 py-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="filter-author"
                className="block text-xs font-medium text-gray-500 mb-1"
              >
                Autor
              </label>
              <input
                id="filter-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Filtrar por autor..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="block text-xs font-medium text-gray-500 mb-1"
              >
                Categoría
              </label>
              <input
                id="filter-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Filtrar por categoría..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="filter-price-min"
                className="block text-xs font-medium text-gray-500 mb-1"
              >
                Precio Mín
              </label>
              <input
                id="filter-price-min"
                type="number"
                min={0}
                step={0.01}
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label
                htmlFor="filter-price-max"
                className="block text-xs font-medium text-gray-500 mb-1"
              >
                Precio Máx
              </label>
              <input
                id="filter-price-max"
                type="number"
                min={0}
                step={0.01}
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                placeholder="999.99"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-4">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Limpiar
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Aplicar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
