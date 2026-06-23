import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCreateBookMutation } from './booksApi'
import ErrorAlert from '../../shared/components/ErrorAlert'
import FieldInput from '../../shared/components/FieldInput'
import FieldSelect from '../../shared/components/FieldSelect'
import { getErrorMessage } from '../../utils/errorMessages'
import { Format, StockType } from '../../types/api'
import type { Format as FormatType, StockType as StockTypeType } from '../../types/api'

const FORMATS: { value: string; label: string }[] = Object.values(Format).map((f) => ({
  value: f,
  label: f === 'EBOOK' ? 'Digital' : f.charAt(0) + f.slice(1).toLowerCase(),
}))

function getStockTypeFromFormat(format: FormatType): StockTypeType {
  return format === Format.EBOOK ? StockType.DIGITAL : StockType.PHYSICAL
}

interface FormErrors {
  title?: string
  author?: string
  isbn?: string
  category?: string
  price?: string
  stock?: string
  publicationDate?: string
  general?: string
}

export default function BookCreatePage() {
  const navigate = useNavigate()
  const [createBook, { isLoading }] = useCreateBookMutation()

  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [isbn, setIsbn] = useState('')
  const [category, setCategory] = useState('')
  const [format, setFormat] = useState<FormatType>(Format.PAPERBACK)
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('0')
  const [publicationDate, setPublicationDate] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})

  const stockType = getStockTypeFromFormat(format)
  const isDigital = stockType === StockType.DIGITAL

  const validate = (): FormErrors => {
    const errs: FormErrors = {}

    if (!title.trim()) errs.title = 'El título es obligatorio'
    if (!author.trim()) errs.author = 'El autor es obligatorio'

    const cleanedIsbn = isbn.replace(/-/g, '')
    if (!/^\d{13}$/.test(cleanedIsbn)) {
      errs.isbn = 'El ISBN debe tener exactamente 13 dígitos'
    }

    if (!category.trim()) errs.category = 'La categoría es obligatoria'

    const priceNum = Number(price)
    if (!price || !Number.isFinite(priceNum) || priceNum <= 0) {
      errs.price = 'El precio debe ser un número positivo'
    }

    if (!isDigital) {
      const stockNum = Number(stock)
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        errs.stock = 'El stock debe ser un número entero no negativo'
      }
    }

    if (!publicationDate) {
      errs.publicationDate = 'La fecha de publicación es obligatoria'
    }

    return errs
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrors({})

    const validationErrors = validate()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      const result = await createBook({
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.replace(/-/g, ''),
        category: category.trim(),
        format,
        stockType,
        price: Number(price),
        stock: isDigital ? undefined : Number(stock),
        publicationDate,
      }).unwrap()

      navigate(`/books/${result.id}`)
    } catch (err: unknown) {
      setErrors({
        general: getErrorMessage(err, 'Error al crear el libro. Intenta de nuevo.'),
      })
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link to="/books" className="text-sm text-blue-600 hover:text-blue-800">
          &larr; Volver a Libros
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Crear Nuevo Libro</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {errors.general && (
          <div className="mb-4">
            <ErrorAlert message={errors.general} onDismiss={() => setErrors((prev) => ({ ...prev, general: undefined }))} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldInput
            name="title"
            label="Título"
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

          <FieldInput
            name="isbn"
            label="ISBN-13"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            error={errors.isbn}
            disabled={isLoading}
            placeholder="978XXXXXXXXXX"
            maxLength={13}
            required
          />

          <FieldInput
            name="category"
            label="Categoría"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            error={errors.category}
            disabled={isLoading}
            required
          />

          <FieldSelect
            name="format"
            label="Formato"
            value={format}
            onChange={(val) => {
              setFormat(val as FormatType)
              if (getStockTypeFromFormat(val as FormatType) === StockType.DIGITAL) {
                setStock('9999')
              }
            }}
            options={FORMATS}
            disabled={isLoading}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              helpText={isDigital ? 'Stock ilimitado para libros digitales' : undefined}
              required
            />
          </div>

          <FieldInput
            name="publicationDate"
            label="Fecha de Publicación"
            type="date"
            value={publicationDate}
            onChange={(e) => setPublicationDate(e.target.value)}
            error={errors.publicationDate}
            disabled={isLoading}
            required
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Link
              to="/books"
              className="px-4 py-2 text-sm rounded-md border border-gray-300 bg-white hover:bg-gray-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-sm rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Creando...' : 'Crear Libro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
