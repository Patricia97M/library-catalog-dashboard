import { useState, useEffect, type FormEvent } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useGetBookQuery, useUpdateBookMutation } from "./booksApi";
import ErrorAlert from "../../shared/components/ErrorAlert";
import FieldInput from "../../shared/components/FieldInput";
import FieldSelect from "../../shared/components/FieldSelect";
import DatePickerField from "../../shared/components/DatePickerField";
import { getErrorMessage } from "../../utils/errorMessages";
import {
  DIGITAL_FORMAT_OPTIONS,
  PHYSICAL_FORMAT_OPTIONS,
} from "../../utils/bookFormat";
import LoadingSpinner from "../../shared/components/LoadingSpinner";
import { Format } from "../../types/api";
import type { Format as FormatType } from "../../types/api";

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

  const isPhysical = book?.stockType === "PHYSICAL";
  const isDigital = book?.stockType === "DIGITAL";
  const formatOptions = isPhysical ? PHYSICAL_FORMAT_OPTIONS : DIGITAL_FORMAT_OPTIONS;

  const validate = (): FormErrors => {
    const errs: FormErrors = {};
    if (!title.trim()) errs.title = "El titulo es obligatorio";
    if (!author.trim()) errs.author = "El autor es obligatorio";
    if (!category.trim()) errs.category = "La categoria es obligatoria";

    const priceNum = Number(price);
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) {
      errs.price = "El precio debe ser un numero positivo";
    }

    if (!publicationDate) {
      errs.publicationDate = "La fecha de publicacion es obligatoria";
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
      <div className="mx-auto max-w-3xl space-y-4">
        <ErrorAlert
          message={getErrorMessage(bookError, "Error al cargar el libro.")}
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
      <div className="mx-auto max-w-3xl space-y-4">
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/books/${id}`}
          className="inline-flex text-sm font-medium text-blue-700 transition hover:text-blue-900"
        >
          &larr; Volver al detalle
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          Editar libro
        </h1>
        <p className="mt-2 text-sm text-slate-600">{book.title}</p>
      </div>

      <section className="rounded-[28px] border border-slate-200/80 bg-white/95 p-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)] sm:p-8">
        {errors.general && (
          <div className="mb-5">
            <ErrorAlert
              message={errors.general}
              onDismiss={() =>
                setErrors((prev) => ({ ...prev, general: undefined }))
              }
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldInput
              name="title"
              label="Titulo"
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
          </div>

          <FieldInput
            name="isbn"
            label="ISBN-13"
            value={book.isbn}
            onChange={() => {}}
            readOnly
            helpText="El ISBN no se puede modificar despues de la creacion"
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldInput
              name="category"
              label="Categoria"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              error={errors.category}
              disabled={isUpdating}
              required
            />

            <FieldSelect
              name="format"
              label="Formato"
              value={format}
              onChange={(val) => setFormat(val as FormatType)}
              options={formatOptions}
              disabled={isUpdating || isDigital}
              required
              helpText={
                isPhysical
                  ? "En libros físicos solo se puede alternar entre tapa dura y tapa blanda."
                  : "Los libros digitales mantienen formato E-book."
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldInput
              name="stockType"
              label="Tipo de stock"
              value={book.stockType === "PHYSICAL" ? "Fisico" : "Digital"}
              onChange={() => {}}
              readOnly
              helpText="El tipo de stock no se puede modificar despues de la creacion"
            />

            <FieldInput
              name="stock"
              label="Stock actual"
              value={
                book.stockType === "DIGITAL"
                  ? "Ilimitado (Digital)"
                  : String(book.stock)
              }
              onChange={() => {}}
              readOnly
              helpText={
                book.stockType === "PHYSICAL"
                  ? 'Usa "Actualizar stock" en la pagina de detalle para modificarlo.'
                  : undefined
              }
            />
          </div>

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

          <DatePickerField
            name="publicationDate"
            label="Fecha de publicacion"
            value={publicationDate}
            onChange={setPublicationDate}
            error={errors.publicationDate}
            disabled={isUpdating}
            required
          />

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <Link
              to={`/books/${id}`}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isUpdating}
              className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
