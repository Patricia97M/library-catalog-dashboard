import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  useGetBookQuery,
  useDeleteBookMutation,
  useUpdateStockMutation,
  useDiscontinueBookMutation,
} from './booksApi'
import BookStatusBadge from './components/BookStatusBadge'
import StockUpdateDialog from './components/StockUpdateDialog'
import DiscontinueDialog from './components/DiscontinueDialog'
import ConfirmDialog from '../../shared/components/ConfirmDialog'
import LoadingSpinner from '../../shared/components/LoadingSpinner'
import ErrorAlert from '../../shared/components/ErrorAlert'
import { getErrorMessage } from '../../utils/errorMessages'
import type { StockMovement } from '../../types/api'

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const {
    data: book,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetBookQuery(id!)

  const [deleteBook, { isLoading: isDeleting }] = useDeleteBookMutation()
  const [updateStock, { isLoading: isUpdatingStock }] = useUpdateStockMutation()
  const [discontinueBook, { isLoading: isDiscontinuing }] = useDiscontinueBookMutation()

  const [showStockDialog, setShowStockDialog] = useState(false)
  const [showDiscontinueDialog, setShowDiscontinueDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [stockError, setStockError] = useState<string | null>(null)

  const handleStockUpdate = async (delta: number, reason?: string) => {
    setStockError(null)
    try {
      await updateStock({ id: id!, data: { delta, reason } }).unwrap()
      setShowStockDialog(false)
    } catch (err: unknown) {
      setStockError(getErrorMessage(err, 'Error al actualizar el stock.'))
    }
  }

  const handleDiscontinue = async () => {
    try {
      await discontinueBook(id!).unwrap()
      setShowDiscontinueDialog(false)
    } catch {
      // Handled by RTK Query error state
    }
  }

  const handleDelete = async () => {
    try {
      await deleteBook(id!).unwrap()
      navigate('/books')
    } catch {
      // Handled by RTK Query error state
    }
  }

  if (isLoading) return <LoadingSpinner message="Cargando detalle del libro..." />
  if (isError) {
    return (
      <div>
        <ErrorAlert message={getErrorMessage(error, 'Error al cargar el libro.')} onDismiss={() => refetch()} />
        <Link to="/books" className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-800">
          &larr; Volver a Libros
        </Link>
      </div>
    )
  }
  if (!book) {
    return (
      <div>
        <ErrorAlert message="Libro no encontrado." />
        <Link to="/books" className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-800">
          &larr; Volver a Libros
        </Link>
      </div>
    )
  }

  const isDiscontinued = book.status === 'DISCONTINUED'

  return (
    <div>
      <div className="mb-6">
        <Link to="/books" className="text-sm text-blue-600 hover:text-blue-800">
          &larr; Volver a Libros
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{book.title}</h1>
              <BookStatusBadge status={book.status} />
            </div>
            <p className="text-sm text-gray-500 mb-4">por {book.author}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <InfoItem label="ISBN" value={book.isbn} />
              <InfoItem label="Categoría" value={book.category} />
              <InfoItem label="Formato" value={book.format} />
              <InfoItem
                label="Tipo de Stock"
                value={book.stockType === 'PHYSICAL' ? 'Físico' : 'Digital'}
              />
              <InfoItem
                label="Stock"
                value={book.stockType === 'DIGITAL' ? 'Ilimitado' : String(book.stock)}
              />
              <InfoItem label="Precio" value={`$${Number(book.price).toFixed(2)}`} />
              <InfoItem
                label="Fecha de Publicación"
                value={new Date(book.publicationDate).toLocaleDateString()}
              />
              <InfoItem
                label="Creado"
                value={new Date(book.createdAt).toLocaleDateString()}
              />
              <InfoItem
                label="Actualizado"
                value={new Date(book.updatedAt).toLocaleDateString()}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-gray-200">
          {!isDiscontinued && (
            <>
              <button
                onClick={() => setShowStockDialog(true)}
                className="px-4 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Actualizar Stock
              </button>
              <button
                onClick={() => setShowDiscontinueDialog(true)}
                className="px-4 py-2 text-sm rounded-md border border-orange-300 text-orange-700 bg-white hover:bg-orange-50"
              >
                Descontinuar
              </button>
            </>
          )}
          <Link
            to={`/books/${id}/edit`}
            className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700"
          >
            Editar
          </Link>
          <button
            onClick={() => setShowDeleteDialog(true)}
            className="px-4 py-2 text-sm rounded-md border border-red-300 text-red-700 bg-white hover:bg-red-50"
          >
            Eliminar
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Historial de Movimientos de Stock</h2>

        {!book.recentMovements || book.recentMovements.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No hay movimientos de stock registrados.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Fecha</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Cambio</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Stock Anterior</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nuevo Stock</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Motivo</th>
                </tr>
              </thead>
              <tbody>
                {book.recentMovements.map((movement: StockMovement) => (
                  <tr key={movement.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          movement.delta > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {movement.delta > 0 ? '+' : ''}
                        {movement.delta}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{movement.previousStock}</td>
                    <td className="px-4 py-3 text-gray-700">{movement.newStock}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[200px] truncate">
                      {movement.reason || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StockUpdateDialog
        open={showStockDialog}
        bookTitle={book.title}
        currentStock={book.stock}
        stockType={book.stockType}
        onConfirm={handleStockUpdate}
        onCancel={() => {
          setShowStockDialog(false)
          setStockError(null)
        }}
        loading={isUpdatingStock}
        error={stockError}
      />

      <DiscontinueDialog
        open={showDiscontinueDialog}
        bookTitle={book.title}
        onConfirm={handleDiscontinue}
        onCancel={() => setShowDiscontinueDialog(false)}
        loading={isDiscontinuing}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        title="Eliminar Libro"
        message={
          <span>
            ¿Estás seguro de que querés eliminar <strong>{book.title}</strong>? Esta acción no se puede deshacer.
          </span>
        }
        confirmLabel="Eliminar"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
        loading={isDeleting}
      />
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</dt>
      <dd className="mt-0.5 text-gray-900 font-medium">{value}</dd>
    </div>
  )
}
