import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  useGetBookQuery,
  useDeleteBookMutation,
  useUpdateStockMutation,
  useDiscontinueBookMutation,
} from "./booksApi";
import BookStatusBadge from "./components/BookStatusBadge";
import StockUpdateDialog from "./components/StockUpdateDialog";
import ConfirmDialog from "../../shared/components/ConfirmDialog";
import LoadingSpinner from "../../shared/components/LoadingSpinner";
import ErrorAlert from "../../shared/components/ErrorAlert";
import { getErrorMessage } from "../../utils/errorMessages";
import { getFormatLabel } from "../../utils/bookFormat";
import type { StockMovement } from "../../types/api";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: book,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetBookQuery(id!);
  const [deleteBook, { isLoading: isDeleting }] = useDeleteBookMutation();
  const [updateStock, { isLoading: isUpdatingStock }] =
    useUpdateStockMutation();
  const [discontinueBook, { isLoading: isDiscontinuing }] =
    useDiscontinueBookMutation();

  const [showStockDialog, setShowStockDialog] = useState(false);
  const [showDiscontinueDialog, setShowDiscontinueDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [discontinueError, setDiscontinueError] = useState<string | null>(null);

  const handleStockUpdate = async (delta: number, reason?: string) => {
    setStockError(null);
    try {
      await updateStock({ id: id!, data: { delta, reason } }).unwrap();
      setShowStockDialog(false);
    } catch (err: unknown) {
      setStockError(getErrorMessage(err, "Error al actualizar el stock."));
    }
  };

  const handleDiscontinue = async () => {
    setDiscontinueError(null);
    try {
      await discontinueBook(id!).unwrap();
      setShowDiscontinueDialog(false);
    } catch (err: unknown) {
      setDiscontinueError(
        getErrorMessage(err, "Error al descontinuar el libro."),
      );
    }
  };

  const handleDelete = async () => {
    setDeleteError(null);
    try {
      await deleteBook(id!).unwrap();
      navigate("/books");
    } catch (err: unknown) {
      setDeleteError(getErrorMessage(err, "Error al eliminar el libro."));
    }
  };

  if (isLoading)
    return <LoadingSpinner message="Cargando detalle del libro..." />;
  if (isError) {
    return (
      <div className="space-y-4">
        <ErrorAlert
          message={getErrorMessage(error, "Error al cargar el libro.")}
          onDismiss={() => refetch()}
        />
        <Link
          to="/books"
          className="inline-flex text-sm font-medium text-blue-700 transition hover:text-blue-900"
        >
          &larr; Volver a libros
        </Link>
      </div>
    );
  }
  if (!book) {
    return (
      <div className="space-y-4">
        <ErrorAlert message="Libro no encontrado." />
        <Link
          to="/books"
          className="inline-flex text-sm font-medium text-blue-700 transition hover:text-blue-900"
        >
          &larr; Volver a libros
        </Link>
      </div>
    );
  }

  const isDiscontinued = book.status === "DISCONTINUED";
  const isPhysical = book.stockType === "PHYSICAL";
  const stats = [
    { label: "ISBN", value: book.isbn },
    { label: "Categoria", value: book.category },
    { label: "Formato", value: getFormatLabel(book.format) },
    {
      label: "Tipo de stock",
      value: book.stockType === "PHYSICAL" ? "Fisico" : "Digital",
    },
    {
      label: "Stock",
      value: book.stockType === "DIGITAL" ? "Ilimitado" : String(book.stock),
    },
    { label: "Precio", value: `$${Number(book.price).toFixed(2)}` },
    {
      label: "Publicacion",
      value: new Date(book.publicationDate).toLocaleDateString(),
    },
    {
      label: "Ingresado",
      value: new Date(book.createdAt).toLocaleDateString(),
    },
    {
      label: "Actualizado",
      value: new Date(book.updatedAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/books"
        className="inline-flex text-sm font-medium text-blue-700 transition hover:text-blue-900"
      >
        &larr; Volver a libros
      </Link>

      <section className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/95 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-950 to-slate-800 px-6 py-7 text-white sm:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
                Ficha del libro
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {book.title}
                </h1>
                <BookStatusBadge status={book.status} />
              </div>
              <p className="mt-3 text-sm text-slate-300">por {book.author}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4 lg:w-auto">
              {[
                {
                  value:
                    book.stockType === "DIGITAL" ? "∞" : String(book.stock),
                  label: "Stock",
                },
                { value: book.category, label: "Categoria" },
                {
                  value: book.stockType === "DIGITAL" ? "Digital" : "Fisico",
                  label: "Tipo",
                },
                { value: `$${Number(book.price).toFixed(2)}`, label: "Precio" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur"
                >
                  <div className="text-lg font-semibold">{item.value}</div>
                  <div className="text-[11px] uppercase tracking-[0.22em] text-slate-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((item) => (
              <InfoItem
                key={item.label}
                label={item.label}
                value={item.value}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-6">
            {!isDiscontinued && (
              <>
                {isPhysical && (
                  <button
                    onClick={() => setShowStockDialog(true)}
                    className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
                  >
                    Actualizar stock
                  </button>
                )}

                <button
                  onClick={() => setShowDiscontinueDialog(true)}
                  className="rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
                >
                  Descontinuar
                </button>
              </>
            )}
            <Link
              to={`/books/${id}/edit`}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Editar
            </Link>
            {!isDiscontinued && (
              <button
                onClick={() => setShowDeleteDialog(true)}
                className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
              >
                Eliminar
              </button>
            )}
          </div>

          {(deleteError || discontinueError) && (
            <div className="mt-6 space-y-3">
              {deleteError && (
                <ErrorAlert
                  message={deleteError}
                  onDismiss={() => setDeleteError(null)}
                />
              )}
              {discontinueError && (
                <ErrorAlert
                  message={discontinueError}
                  onDismiss={() => setDiscontinueError(null)}
                />
              )}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200/80 bg-white/95 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
            Historial
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-slate-900">
            Movimientos de stock
          </h2>
        </div>

        {!book.recentMovements || book.recentMovements.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No hay movimientos de stock registrados.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Fecha
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Cambio
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Stock previo
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Nuevo stock
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">
                    Motivo
                  </th>
                </tr>
              </thead>
              <tbody>
                {book.recentMovements.map((movement: StockMovement) => (
                  <tr
                    key={movement.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {new Date(movement.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-semibold ${movement.delta > 0 ? "text-emerald-600" : "text-rose-600"}`}
                      >
                        {movement.delta > 0 ? "+" : ""}
                        {movement.delta}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {movement.previousStock}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {movement.newStock}
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-slate-500">
                      <span className="block truncate">
                        {movement.reason || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <StockUpdateDialog
        open={showStockDialog}
        bookTitle={book.title}
        currentStock={book.stock}
        stockType={book.stockType}
        onConfirm={handleStockUpdate}
        onCancel={() => {
          setShowStockDialog(false);
          setStockError(null);
        }}
        loading={isUpdatingStock}
        error={stockError}
      />

      <ConfirmDialog
        open={showDiscontinueDialog}
        title="Descontinuar libro"
        message={
          <span>
            ¿Estas seguro de que quieres descontinuar{" "}
            <strong>{book.title}</strong>? Esta accion no se puede deshacer.
          </span>
        }
        errorMessage={discontinueError ?? undefined}
        confirmLabel="Descontinuar"
        confirmVariant="danger"
        onConfirm={handleDiscontinue}
        onCancel={() => {
          setShowDiscontinueDialog(false);
          setDiscontinueError(null);
        }}
        loading={isDiscontinuing}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        title="Eliminar libro"
        message={
          <span>
            ¿Estas seguro de que quieres eliminar <strong>{book.title}</strong>?
            Esta accion no se puede deshacer.
          </span>
        }
        errorMessage={deleteError ?? undefined}
        confirmLabel="Eliminar"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onCancel={() => {
          setShowDeleteDialog(false);
          setDeleteError(null);
        }}
        loading={isDeleting}
      />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-2 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}
