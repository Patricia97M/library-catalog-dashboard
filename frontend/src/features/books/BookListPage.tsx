import { useState, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useGetBooksQuery, useDeleteBookMutation, useDiscontinueBookMutation } from './booksApi'
import BookStatusBadge from './components/BookStatusBadge'
import DiscontinueDialog from './components/DiscontinueDialog'
import ConfirmDialog from '../../shared/components/ConfirmDialog'
import Pagination from '../../shared/components/Pagination'
import Select from '../../shared/components/Select'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import ErrorAlert from '../../shared/components/ErrorAlert'
import { getErrorMessage } from '../../utils/errorMessages'
import type { Book } from '../../types/api'
import { BookStatus } from '../../types/api'

const BOOK_STATUSES = Object.values(BookStatus)

const statusLabels: Record<string, string> = {
  AVAILABLE: 'Disponible',
  LOW_STOCK: 'Stock Bajo',
  OUT_OF_STOCK: 'Sin Stock',
  DISCONTINUED: 'Descontinuado',
}

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = Number(searchParams.get('page')) || 1
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const status = searchParams.get('status') || ''
  const stockTypeFilter = searchParams.get('stockType') || ''
  const sortBy = searchParams.get('sortBy') || 'createdAt'
  const order = searchParams.get('order') || 'desc'

  const [localSearch, setLocalSearch] = useState(search)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [discontinueId, setDiscontinueId] = useState<string | null>(null)

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = { page, limit: 10, sortBy, order }
    if (search) params.search = search
    if (category) params.category = category
    if (status) params.status = status
    if (stockTypeFilter) params.stockType = stockTypeFilter
    return params
  }, [page, search, category, status, stockTypeFilter, sortBy, order])

  const { data, isLoading, isError, error, refetch } = useGetBooksQuery(queryParams)
  const [deleteBook, { isLoading: isDeleting }] = useDeleteBookMutation()
  const [discontinueBook, { isLoading: isDiscontinuing }] = useDiscontinueBookMutation()

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value)
      } else {
        next.delete(key)
      }
    })
    if (!updates.hasOwnProperty('page')) {
      next.set('page', '1')
    }
    setSearchParams(next)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams({ search: localSearch })
  }

  const handleSort = (field: string) => {
    if (sortBy === field) {
      updateParams({ sortBy: field, order: order === 'asc' ? 'desc' : 'asc' })
    } else {
      updateParams({ sortBy: field, order: 'asc' })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteBook(id).unwrap()
      setDeleteId(null)
    } catch {
      // Error is handled via RTK Query cache
    }
  }

  const handleDiscontinue = async (id: string) => {
    try {
      await discontinueBook(id).unwrap()
      setDiscontinueId(null)
    } catch {
      // Error is handled via RTK Query cache
    }
  }

  const deleteBookItem = deleteId ? data?.data.find((b) => b.id === deleteId) : null
  const discontinueBookItem = discontinueId ? data?.data.find((b) => b.id === discontinueId) : null

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) return null
    return <span className="ml-1">{order === 'asc' ? '▲' : '▼'}</span>
  }

  const categories = useMemo(() => {
    if (!data?.data) return []
    return [...new Set(data.data.map((b) => b.category))].sort()
  }, [data?.data])

  if (isLoading) return <LoadingSpinner message="Cargando libros..." />
  if (isError) {
    return (
      <div className="p-4">
        <ErrorAlert message={getErrorMessage(error, 'Error al cargar los libros.')} onDismiss={() => refetch()} />
      </div>
    )
  }

  const books = data?.data ?? []
  const totalPages = data ? Math.ceil(data.meta.total / data.meta.limit) : 1

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Libros</h1>
        <Link
          to="/books/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
        >
          + Nuevo Libro
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Buscar por título o autor..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded-md border border-gray-300 hover:bg-gray-200"
            >
              Buscar
            </button>
          </form>

          <Select
            value={category}
            onChange={(val) => updateParams({ category: val })}
            options={[
              { value: '', label: 'Todas las Categorías' },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
            aria-label="Filtrar por categoría"
            className="min-w-[160px]"
          />

          <Select
            value={status}
            onChange={(val) => updateParams({ status: val })}
            options={[
              { value: '', label: 'Todos los Estados' },
              ...BOOK_STATUSES.map((s) => ({
                value: s,
                label: statusLabels[s] ?? s.replace(/_/g, ' '),
              })),
            ]}
            aria-label="Filtrar por estado"
            className="min-w-[160px]"
          />

          <Select
            value={stockTypeFilter}
            onChange={(val) => updateParams({ stockType: val })}
            options={[
              { value: '', label: 'Todos los Tipos' },
              { value: 'PHYSICAL', label: 'Físico' },
              { value: 'DIGITAL', label: 'Digital' },
            ]}
            aria-label="Filtrar por tipo de stock"
            className="min-w-[160px]"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th
                className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('title')}
              >
                Título {renderSortIcon('title')}
              </th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Autor</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">ISBN</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Categoría</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Formato</th>
              <th
                className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('stock')}
              >
                Stock {renderSortIcon('stock')}
              </th>
              <th
                className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer select-none whitespace-nowrap"
                onClick={() => handleSort('price')}
              >
                Precio {renderSortIcon('price')}
              </th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Estado</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600 whitespace-nowrap">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                  No se encontraron libros.
                </td>
              </tr>
            ) : (
              books.map((book: Book) => (
                <tr key={book.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <Link
                      to={`/books/${book.id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      {book.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{book.author}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{book.isbn}</td>
                  <td className="px-4 py-3 text-gray-700">{book.category}</td>
                  <td className="px-4 py-3 text-gray-700">
                    {book.format === 'EBOOK' ? 'Digital' : book.format.charAt(0) + book.format.slice(1).toLowerCase()}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {book.stockType === 'DIGITAL' ? (
                      <span className="text-gray-400">∞</span>
                    ) : (
                      book.stock
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-700">${Number(book.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <BookStatusBadge status={book.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/books/${book.id}`}
                        className="px-2.5 py-1.5 text-xs rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700"
                      >
                        Ver
                      </Link>
                      <Link
                        to={`/books/${book.id}/edit`}
                        className="px-2.5 py-1.5 text-xs rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700"
                      >
                        Editar
                      </Link>
                      {book.status !== 'DISCONTINUED' && (
                        <button
                          onClick={() => setDiscontinueId(book.id)}
                          className="px-2.5 py-1.5 text-xs rounded border border-orange-300 bg-white hover:bg-orange-50 text-orange-700"
                        >
                          Descontinuar
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteId(book.id)}
                        className="px-2.5 py-1.5 text-xs rounded border border-red-300 bg-white hover:bg-red-50 text-red-700"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={(p) => updateParams({ page: String(p) })} />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar Libro"
        message={
          <span>
            ¿Estás seguro de que querés eliminar <strong>{deleteBookItem?.title ?? ''}</strong>? Esta acción no se puede deshacer.
          </span>
        }
        confirmLabel="Eliminar"
        confirmVariant="danger"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => setDeleteId(null)}
        loading={isDeleting}
      />

      <DiscontinueDialog
        open={discontinueId !== null}
        bookTitle={discontinueBookItem?.title ?? ''}
        onConfirm={() => discontinueId && handleDiscontinue(discontinueId)}
        onCancel={() => setDiscontinueId(null)}
        loading={isDiscontinuing}
      />
    </div>
  )
}
