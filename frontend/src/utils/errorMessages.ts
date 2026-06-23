const ERROR_MAP: Record<string, string> = {
  INVALID_EMAIL: 'El correo electrónico no es válido.',
  INVALID_CREDENTIALS: 'Credenciales inválidas. Verifica tu correo y contraseña.',
  EMAIL_ALREADY_REGISTERED: 'Este correo electrónico ya está registrado.',
  INVALID_STOCK: 'El stock ingresado no es válido.',
  INVALID_PRICE: 'El precio ingresado no es válido.',
  INVALID_ISBN: 'El ISBN ingresado no es válido. Debe tener 13 dígitos.',
  INVALID_BOOK_ID: 'El ID del libro no es válido.',
  DISCONTINUED_BOOK: 'El libro ya está discontinuado.',
  DIGITAL_STOCK_IMMUTABLE: 'No se puede modificar el stock de un libro digital.',
  INSUFFICIENT_STOCK: 'Stock insuficiente para realizar la operación.',
  BOOK_NOT_FOUND: 'Libro no encontrado.',
  ISBN_CONFLICT: 'Ya existe un libro con ese ISBN.',
  DISCONTINUED_BOOK_DELETION: 'No se puede eliminar un libro discontinuado.',
}

const STATUS_MAP: Record<number, string> = {
  401: 'No autorizado. Debes iniciar sesión.',
  403: 'Acceso denegado. Se requieren permisos de administrador.',
  404: 'Recurso no encontrado.',
  500: 'Error interno del servidor. Intenta de nuevo más tarde.',
}

function extractCodeFromType(typeUrl: string): string | null {
  const segments = typeUrl.split('/')
  const last = segments[segments.length - 1]
  return last ? last.toUpperCase().replace(/-/g, '_') : null
}

export function getErrorMessage(error: unknown, fallback = 'Ha ocurrido un error inesperado.'): string {
  if (!error) return fallback

  const err = error as Record<string, unknown>
  const data = err?.data as Record<string, unknown> | undefined

  if (data?.type && typeof data.type === 'string') {
    const code = extractCodeFromType(data.type)
    if (code && ERROR_MAP[code]) return ERROR_MAP[code]
  }

  if (data?.message && Array.isArray(data.message)) {
    return data.message.join('. ')
  }

  if (data?.message && typeof data.message === 'string') {
    if (data.message === 'Unauthorized') return STATUS_MAP[401]
    if (data.message === 'Forbidden' || data.message === 'Admin access required') return STATUS_MAP[403]
    return data.message
  }

  if (typeof err.status === 'number' && STATUS_MAP[err.status]) {
    return STATUS_MAP[err.status]
  }

  if (err.status === 'FETCH_ERROR') {
    return 'Error de conexión. Verifica tu conexión a internet.'
  }
  if (err.status === 'PARSING_ERROR') {
    return 'Error al procesar la respuesta del servidor.'
  }

  return fallback
}
