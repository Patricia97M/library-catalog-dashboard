import { useState, useEffect, type FormEvent } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useGetBookQuery, useUpdateBookMutation } from "./booksApi";
import ErrorAlert from "../../shared/components/ErrorAlert";
import FieldInput from "../../shared/components/FieldInput";
import FieldSelect from "../../shared/components/FieldSelect";
import { getErrorMessage } from "../../utils/errorMessages";
import LoadingSpinner from "../../shared/components/LoadingSpinner";
import { Format } from "../../types/api";
import type { Format as FormatType } from "../../types/api";

const FORMATS: { value: string; label: string }[] = Object.values(Format).map(
  (f) => ({
    value: f,
    label: f === "EBOOK" ? "Digital" : f.charAt(0) + f.slice(1).toLowerCase(),
  }),
);

interface FormErrors {
  title?: string;
  author?: string;
  category?: string;
  price?: string;
  publicationDate?: string;
  general?: string;
}

export default function BookEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: book,
    isLoading: isLoadingBook,
    isError: isBookError,
    error: bookError,
  } = useGetBookQuery(id!);
  const [updateBook, { isLoading: isUpdating }] = useUpdateBookMutation();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState<FormatType>(Format.PAPERBACK);
  const [price, setPrice] = useState("");
  const [publicationDate, setPublicationDate] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (book) {
      setTitle(book.title);
      setAuthor(book.author);
      setCategory(book.category);
      setFormat(book.format);
      setPrice(String(book.price));
      setPublicationDate(
        book.publicationDate ? book.publicationDate.split("T")[0] : "",
      );
    }
  }, [book]);

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!title.trim()) errs.title = "El título es obligatorio";
    if (!author.trim()) errs.author = "El autor es obligatorio";
    if (!category.trim()) errs.category = "La categoría es obligatoria";

    const priceNum = Number(price);
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) {
      errs.price = "El precio debe ser un número positivo";
    }

    if (!publicationDate) {
      errs.publicationDate = "La fecha de publicación es obligatoria";
    }

    return errs;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await updateBook({
        id: id!,
        data: {
          title: title.trim(),
          author: author.trim(),
          category: category.trim(),
          format,
          price: Number(price),
          publicationDate,
        },
      }).unwrap();

      navigate(`/books/${id}`);
    } catch (err: unknown) {
      setErrors({
        general: getErrorMessage(
          err,
          "Error al actualizar el libro. Intenta de nuevo.",
        ),
      });
    }
  };

  if (isLoadingBook) return <LoadingSpinner message="Cargando libro..." />;
  if (isBookError) {
    return (
      <div className="max-w-2xl mx-auto">
        <ErrorAlert
          message={getErrorMessage(bookError, "Error al cargar el libro.")}
        />
        <Link
          to="/books"
          className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-800"
        >
          &larr; Volver a Libros
        </Link>
      </div>
    );
  }
  if (!book) {
    return (
      <div className="max-w-2xl mx-auto">
        <ErrorAlert message="Libro no encontrado." />
        <Link
          to="/books"
          className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-800"
        >
          &larr; Volver a Libros
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          to={`/books/${id}`}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          &larr; Volver al Detalle
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Editar Libro</h1>
        <p className="text-sm text-gray-500 mt-1">{book.title}</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {errors.general && (
          <div className="mb-4">
            <ErrorAlert
              message={errors.general}
              onDismiss={() =>
                setErrors((prev) => ({ ...prev, general: undefined }))
              }
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldInput
            name="title"
            label="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            disabled={isUpdating}
            required
          />

          <FieldInput
            name="author"
            label="Autor"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            error={errors.author}
            disabled={isUpdating}
            required
          />

          <FieldInput
            name="isbn"
            label="ISBN-13"
            value={book.isbn}
            onChange={() => {}}
            readOnly
            helpText="El ISBN no se puede modificar después de la creación"
          />

          <FieldInput
            name="category"
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={errors.category}
            disabled={isUpdating}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldSelect
              name="format"
              label="Formato"
              value={format}
              onChange={(val) => setFormat(val as FormatType)}
              options={FORMATS}
              disabled={isUpdating}
              required
            />
            <FieldInput
              name="stockType"
              label="Tipo de Stock"
              value={book.stockType === "PHYSICAL" ? "Físico" : "Digital"}
              onChange={() => {}}
              readOnly
              helpText="El tipo de stock no se puede modificar después de la creación"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FieldInput
              name="price"
              label="Precio ($)"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              disabled={isUpdating}
              step="0.01"
              min="0.01"
              required
            />
            <FieldInput
              name="stock"
              label="Stock Actual"
              value={
                book.stockType === "DIGITAL"
                  ? "Ilimitado (Digital)"
                  : String(book.stock)
              }
              onChange={() => {}}
              readOnly
              helpText={
                book.stockType === "PHYSICAL"
                  ? 'Usa "Actualizar Stock" en la página de detalle para modificarlo.'
                  : ""
              }
            />
          </div>

          <FieldInput
            name="publicationDate"
            label="Fecha de Publicación"
            type="date"
            value={publicationDate}
            onChange={(e) => setPublicationDate(e.target.value)}
            error={errors.publicationDate}
            disabled={isUpdating}
            required
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Link
              to={`/books/${id}`}
              className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isUpdating}
              className="px-4 py-2 text-sm rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {isUpdating ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
