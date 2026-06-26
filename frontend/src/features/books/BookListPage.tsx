import { useState, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  useGetBooksQuery,
  useDeleteBookMutation,
  useDiscontinueBookMutation,
} from "./booksApi";
import BookStatusBadge from "./components/BookStatusBadge";
import DiscontinueDialog from "./components/DiscontinueDialog";
import ConfirmDialog from "../../shared/components/ConfirmDialog";
import Pagination from "../../shared/components/Pagination";
import Select from "../../shared/components/Select";
import LoadingSpinner from "../../shared/components/LoadingSpinner";
import ErrorAlert from "../../shared/components/ErrorAlert";
import { getErrorMessage } from "../../utils/errorMessages";
import { getFormatLabel } from "../../utils/bookFormat";
import type { Book } from "../../types/api";
import { BookStatus } from "../../types/api";

const BOOK_STATUSES = Object.values(BookStatus);

const statusLabels: Record<string, string> = {
  AVAILABLE: "Disponible",
  LOW_STOCK: "Stock bajo",
  OUT_OF_STOCK: "Sin stock",
  DISCONTINUED: "Descontinuado",
};

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";
  const stockTypeFilter = searchParams.get("stockType") || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") || "desc";

  const [localSearch, setLocalSearch] = useState(search);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [discontinueId, setDiscontinueId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [discontinueError, setDiscontinueError] = useState<string | null>(null);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {
      page,
      limit: 10,
      sortBy,
      order,
    };
    if (search) params.search = search;
    if (category) params.category = category;
    if (status) params.status = status;
    if (stockTypeFilter) params.stockType = stockTypeFilter;
    return params;
  }, [page, search, category, status, stockTypeFilter, sortBy, order]);

  const { data, isLoading, isError, error, refetch } =
    useGetBooksQuery(queryParams);
  const [deleteBook, { isLoading: isDeleting }] = useDeleteBookMutation();
  const [discontinueBook, { isLoading: isDiscontinuing }] =
    useDiscontinueBookMutation();

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    });
    if (!Object.prototype.hasOwnProperty.call(updates, "page")) {
      next.set("page", "1");
    }
    setSearchParams(next);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: localSearch });
  };

  const handleClearSearch = () => {
    setLocalSearch("");
    updateParams({ search: "" });
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      updateParams({ sortBy: field, order: order === "asc" ? "desc" : "asc" });
    } else {
      updateParams({ sortBy: field, order: "asc" });
    }
  };

  const handleDelete = async (id: string) => {
    setDeleteError(null);
    try {
      await deleteBook(id).unwrap();
      setDeleteId(null);
    } catch (err: unknown) {
      setDeleteError(getErrorMessage(err, "Error al eliminar el libro."));
    }
  };

  const handleDiscontinue = async (id: string) => {
    setDiscontinueError(null);
    try {
      await discontinueBook(id).unwrap();
      setDiscontinueId(null);
    } catch (err: unknown) {
      setDiscontinueError(
        getErrorMessage(err, "Error al descontinuar el libro."),
      );
    }
  };

  const deleteBookItem = deleteId
    ? data?.data.find((b) => b.id === deleteId)
    : null;
  const discontinueBookItem = discontinueId
    ? data?.data.find((b) => b.id === discontinueId)
    : null;

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) return null;
    return <span className="ml-1 text-xs">{order === "asc" ? "▲" : "▼"}</span>;
  };

  const categories = useMemo(() => {
    if (!data?.data) return [];
    return [...new Set(data.data.map((b) => b.category))].sort();
  }, [data?.data]);

  if (isLoading) return <LoadingSpinner message="Cargando libros..." />;
  if (isError) {
    return (
      <div className="p-1">
        <ErrorAlert
          message={getErrorMessage(error, "Error al cargar los libros.")}
          onDismiss={() => refetch()}
        />
      </div>
    );
  }

  const books = data?.data ?? [];
  const totalPages = data ? Math.ceil(data.meta.total / data.meta.limit) : 1;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
            Inventario de libros
          </h1>
        </div>

        <Link
          to="/books/new"
          className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-800"
        >
          + Nuevo libro
        </Link>
      </header>

      <section className="rounded-[24px] border border-slate-200/80 bg-white/90 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.05)] sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
              Busqueda y filtros
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 flex-row">
          <form onSubmit={handleSearch} className="flex gap-x-2 md:min-w-90">
            <div className="relative flex-auto ">
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Buscar por titulo o autor..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-24 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
              <div className="absolute inset-y-0 right-0 flex items-center gap-1 pr-2">
                {localSearch && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    aria-label="Limpiar búsqueda"
                    title="Limpiar búsqueda"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18 18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              Buscar
            </button>
          </form>

          <Select
            value={category}
            onChange={(val) => updateParams({ category: val })}
            options={[
              { value: "", label: "Todas las categorias" },
              ...categories.map((c) => ({ value: c, label: c })),
            ]}
            aria-label="Filtrar por categoria"
            className="min-w-45 w-48"
          />

          <Select
            value={status}
            onChange={(val) => updateParams({ status: val })}
            options={[
              { value: "", label: "Todos los estados" },
              ...BOOK_STATUSES.map((s) => ({
                value: s,
                label: statusLabels[s] ?? s.replace(/_/g, " "),
              })),
            ]}
            aria-label="Filtrar por estado"
            className="min-w-45 w-48"
          />

          <Select
            value={stockTypeFilter}
            onChange={(val) => updateParams({ stockType: val })}
            options={[
              { value: "", label: "Todos los tipos" },
              { value: "PHYSICAL", label: "Fisico" },
              { value: "DIGITAL", label: "Digital" },
            ]}
            aria-label="Filtrar por tipo de stock"
            className="min-w-45 w-48"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200">
                <th
                  className="cursor-pointer select-none px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap"
                  onClick={() => handleSort("title")}
                >
                  Titulo {renderSortIcon("title")}
                </th>
                <th className="px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                  Autor
                </th>
                <th className="px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                  ISBN
                </th>
                <th className="px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                  Categoria
                </th>
                <th className="px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                  Formato
                </th>
                <th
                  className="cursor-pointer select-none px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap"
                  onClick={() => handleSort("stock")}
                >
                  Stock {renderSortIcon("stock")}
                </th>
                <th
                  className="cursor-pointer select-none px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap"
                  onClick={() => handleSort("price")}
                >
                  Precio {renderSortIcon("price")}
                </th>
                <th className="px-4 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">
                  Estado
                </th>
                <th className="px-4 py-4 text-right font-semibold text-slate-600 whitespace-nowrap">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {books.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-16 text-center text-slate-500"
                  >
                    No se encontraron libros.
                  </td>
                </tr>
              ) : (
                books.map((book: Book) => (
                  <tr
                    key={book.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50/80"
                  >
                    <td className="px-4 py-4">
                      <Link
                        to={`/books/${book.id}`}
                        className="font-medium text-slate-900 transition hover:text-blue-700"
                      >
                        {book.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{book.author}</td>
                    <td className="px-4 py-4 font-mono text-xs text-slate-500">
                      {book.isbn}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {book.category}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {getFormatLabel(book.format)}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {book.stockType === "DIGITAL" ? (
                        <span className="text-slate-400">∞</span>
                      ) : (
                        book.stock
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      ${Number(book.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-4">
                      <BookStatusBadge status={book.status} />
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/books/${book.id}`}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Ver
                        </Link>

                        {book.status !== "DISCONTINUED" && (
                          <>
                            <Link
                              to={`/books/${book.id}/edit`}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                              Editar
                            </Link>
                            <button
                              onClick={() => setDiscontinueId(book.id)}
                              className="rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-50"
                            >
                              Descontinuar
                            </button>
                            <button
                              onClick={() => setDeleteId(book.id)}
                              className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                            >
                              Eliminar
                            </button>{" "}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="space-y-3 p-4 md:hidden">
          {books.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-slate-500">
              No se encontraron libros.
            </div>
          ) : (
            books.map((book: Book) => (
              <article
                key={book.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/books/${book.id}`}
                      className="block truncate text-base font-semibold text-slate-900"
                    >
                      {book.title}
                    </Link>
                    <p className="mt-1 text-sm text-slate-600">{book.author}</p>
                  </div>
                  <BookStatusBadge status={book.status} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      Categoría
                    </dt>
                    <dd className="mt-1 text-slate-700">{book.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      Formato
                    </dt>
                    <dd className="mt-1 text-slate-700">
                      {getFormatLabel(book.format)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      Stock
                    </dt>
                    <dd className="mt-1 text-slate-700">
                      {book.stockType === "DIGITAL" ? "∞" : book.stock}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      Precio
                    </dt>
                    <dd className="mt-1 text-slate-700">
                      ${Number(book.price).toFixed(2)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    to={`/books/${book.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Ver
                  </Link>
                  <Link
                    to={`/books/${book.id}/edit`}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    Editar
                  </Link>
                  {book.status !== "DISCONTINUED" && (
                    <>
                      <button
                        onClick={() => setDiscontinueId(book.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-medium text-amber-700 transition hover:bg-amber-50"
                      >
                        Descontinuar
                      </button>
                      <button
                        onClick={() => setDeleteId(book.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => updateParams({ page: String(p) })}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Eliminar libro"
        message={
          <span>
            ¿Estas seguro de que quieres eliminar{" "}
            <strong>{deleteBookItem?.title ?? ""}</strong>? Esta accion no se
            puede deshacer.
          </span>
        }
        errorMessage={deleteError ?? undefined}
        confirmLabel="Eliminar"
        confirmVariant="danger"
        onConfirm={() => deleteId && handleDelete(deleteId)}
        onCancel={() => {
          setDeleteId(null);
          setDeleteError(null);
        }}
        loading={isDeleting}
      />

      <DiscontinueDialog
        open={discontinueId !== null}
        bookTitle={discontinueBookItem?.title ?? ""}
        errorMessage={discontinueError ?? undefined}
        onConfirm={() => discontinueId && handleDiscontinue(discontinueId)}
        onCancel={() => {
          setDiscontinueId(null);
          setDiscontinueError(null);
        }}
        loading={isDiscontinuing}
      />
    </div>
  );
}
