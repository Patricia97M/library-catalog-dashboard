import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCreateBookMutation } from "./booksApi";
import ErrorAlert from "../../shared/components/ErrorAlert";
import FieldInput from "../../shared/components/FieldInput";
import FieldSelect from "../../shared/components/FieldSelect";
import DatePickerField from "../../shared/components/DatePickerField";
import { getErrorMessage } from "../../utils/errorMessages";
import { ALL_FORMAT_OPTIONS } from "../../utils/bookFormat";
import { isValidIsbn13, normalizeIsbn13 } from "../../utils/isbn";
import { Format, StockType } from "../../types/api";
import type {
  Format as FormatType,
  StockType as StockTypeType,
} from "../../types/api";

function getStockTypeFromFormat(format: FormatType): StockTypeType {
  return format === Format.EBOOK ? StockType.DIGITAL : StockType.PHYSICAL;
}

interface FormErrors {
  title?: string;
  author?: string;
  isbn?: string;
  category?: string;
  price?: string;
  stock?: string;
  publicationDate?: string;
  general?: string;
}

export default function BookCreatePage() {
  const navigate = useNavigate();
  const [createBook, { isLoading }] = useCreateBookMutation();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [category, setCategory] = useState("");
  const [format, setFormat] = useState<FormatType>(Format.PAPERBACK);
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [publicationDate, setPublicationDate] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const stockType = getStockTypeFromFormat(format);
  const isDigital = stockType === StockType.DIGITAL;

  const validate = (): FormErrors => {
    const errs: FormErrors = {};

    if (!title.trim()) errs.title = "El titulo es obligatorio";
    if (!author.trim()) errs.author = "El autor es obligatorio";

    const cleanedIsbn = normalizeIsbn13(isbn);
    if (!isValidIsbn13(cleanedIsbn)) {
      errs.isbn = "El ISBN debe ser valido y pasar el checksum ISBN-13";
    }

    if (!category.trim()) errs.category = "La categoria es obligatoria";

    const priceNum = Number(price);
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) {
      errs.price = "El precio debe ser un numero positivo";
    }

    if (!isDigital) {
      const stockNum = Number(stock);
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        errs.stock = "El stock debe ser un numero entero no negativo";
      }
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
      const result = await createBook({
        title: title.trim(),
        author: author.trim(),
        isbn: normalizeIsbn13(isbn),
        category: category.trim(),
        format,
        stockType,
        price: Number(price),
        stock: isDigital ? undefined : Number(stock),
        publicationDate,
      }).unwrap();

      navigate(`/books/${result.id}`);
    } catch (err: unknown) {
      setErrors({
        general: getErrorMessage(
          err,
          "Error al crear el libro. Intenta de nuevo.",
        ),
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/books"
          className="inline-flex text-sm font-medium text-blue-700 transition hover:text-blue-900"
        >
          &larr; Volver a libros
        </Link>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
          Crear nuevo libro
        </h1>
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
              disabled={isLoading}
              required
            />

            <FieldInput
              name="author"
              label="Autor"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              error={errors.author}
              disabled={isLoading}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldInput
              name="isbn"
              label="ISBN-13"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              error={errors.isbn}
              disabled={isLoading}
              placeholder="978XXXXXXXXXX"
              maxLength={17}
              required
            />

            <FieldInput
              name="category"
              label="Categoria"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              error={errors.category}
              disabled={isLoading}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldSelect
              name="format"
              label="Formato"
              value={format}
              onChange={(val) => {
                setFormat(val as FormatType);
                if (
                  getStockTypeFromFormat(val as FormatType) ===
                  StockType.DIGITAL
                ) {
                  setStock("9999");
                }
              }}
              options={ALL_FORMAT_OPTIONS}
              disabled={isLoading}
              required
            />

            <DatePickerField
              name="publicationDate"
              label="Fecha de publicacion"
              value={publicationDate}
              onChange={setPublicationDate}
              error={errors.publicationDate}
              disabled={isLoading}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FieldInput
              name="price"
              label="Precio ($)"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              disabled={isLoading}
              step="0.01"
              min="0.01"
              required
            />
            <FieldInput
              name="stock"
              label="Stock"
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              error={errors.stock}
              disabled={isLoading || isDigital}
              min="0"
              helpText={
                isDigital ? "Stock ilimitado para libros digitales" : undefined
              }
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <Link
              to="/books"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Creando..." : "Crear libro"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
