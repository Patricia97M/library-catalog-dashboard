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
  FORMAT_STOCKTYPE_MISMATCH: 'El formato seleccionado no es compatible con el tipo de stock del libro.',
  INSUFFICIENT_STOCK: 'Stock insuficiente para realizar la operación.',
  BOOK_NOT_FOUND: 'Libro no encontrado.',
  ISBN_CONFLICT: 'Ya existe un libro con ese ISBN.',
  DISCONTINUED_BOOK_DELETION: 'No se puede eliminar un libro discontinuado.',
}

const STATUS_MAP: Record<number, string> = {
  400: 'La solicitud tiene datos inválidos. Revisa los campos e inténtalo otra vez.',
  401: 'No autorizado. Debes iniciar sesión.',
  403: 'Acceso denegado. Se requieren permisos de administrador.',
  404: 'Recurso no encontrado.',
  409: 'Conflicto con el estado actual del recurso.',
  500: 'Error interno del servidor. Intenta de nuevo más tarde.',
}

const COMMON_VALIDATION_PATTERNS: Array<[RegExp, string]> = [
  [/should not exist/i, 'La propiedad no está permitida.'],
  [/should not be empty/i, 'Este campo no puede estar vacío.'],
  [/must be an email/i, 'El correo electrónico no es válido.'],
  [/must be a string/i, 'Este campo debe ser texto.'],
  [/must be a number/i, 'Este campo debe ser un número válido.'],
  [/must be a number conforming to the specified constraints/i, 'Este campo debe ser un número válido.'],
  [/must be an integer number/i, 'Este campo debe ser un número entero.'],
  [/must be a date string/i, 'Este campo debe ser una fecha válida.'],
  [/must be a datetime string/i, 'Este campo debe ser una fecha y hora válidas.'],
  [/must be one of the following values/i, 'El valor no es válido.'],
  [/must be longer than or equal to/i, 'El valor es demasiado corto.'],
  [/must be shorter than or equal to/i, 'El valor es demasiado largo.'],
  [/must be greater than or equal to/i, 'El valor debe ser mayor o igual al mínimo permitido.'],
  [/must be greater than/i, 'El valor debe ser mayor al mínimo permitido.'],
  [/must be less than or equal to/i, 'El valor debe ser menor o igual al máximo permitido.'],
  [/must be less than/i, 'El valor debe ser menor al máximo permitido.'],
  [/must match/i, 'El formato del valor no es válido.'],
]

function extractCodeFromType(typeUrl: string): string | null {
  const segments = typeUrl.split('/')
  const last = segments[segments.length - 1]
  return last ? last.toUpperCase().replace(/-/g, '_') : null
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, ' ').trim()
}

function translateValidationText(message: string): string {
  const normalized = normalizeText(message)

  for (const [pattern, translation] of COMMON_VALIDATION_PATTERNS) {
    if (pattern.test(normalized)) {
      return translation
    }
  }

  const propertyMatch = normalized.match(/^property\s+(.+?)\s+should not exist$/i)
  if (propertyMatch) {
    return `La propiedad "${propertyMatch[1]}" no está permitida.`
  }

  const fieldMatch = normalized.match(/^(.+?)\s+(must|should)\s+.+$/i)
  if (fieldMatch) {
    return 'El valor ingresado no es válido.';
  }

  return normalized
}

function toStringList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      if (typeof item === 'string') return [item]
      if (item && typeof item === 'object') {
        const record = item as Record<string, unknown>
        return [record.message, record.error, record.detail]
          .filter((entry): entry is string => typeof entry === 'string')
      }
      return []
    })
  }

  if (typeof value === 'string') {
    return [value]
  }

  return []
}

function getStatusMessage(status: unknown): string | null {
  return typeof status === 'number' && STATUS_MAP[status] ? STATUS_MAP[status] : null
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Ha ocurrido un error inesperado.',
): string {
  if (!error) return fallback

  const err = error as Record<string, unknown>
  const data = err?.data as Record<string, unknown> | undefined
  const status = getStatusMessage(err.status)

  if (data?.type && typeof data.type === 'string') {
    const code = extractCodeFromType(data.type)
    if (code && ERROR_MAP[code]) return ERROR_MAP[code]
  }

  const detailMessages = toStringList(data?.detail)
  if (detailMessages.length) {
    const translated = detailMessages.map(translateValidationText)
    if (translated.length === 1) {
      return translated[0]
    }
    return translated.join(' ')
  }

  const title = typeof data?.title === 'string' ? data.title : null
  if (title) {
    const code = ERROR_MAP[title.toUpperCase().replace(/\s+/g, '_')]
    if (code) return code
    if (title === 'Unauthorized' && STATUS_MAP[401]) return STATUS_MAP[401]
    if ((title === 'Forbidden' || title === 'Admin access required') && STATUS_MAP[403]) {
      return STATUS_MAP[403]
    }
    if (status && title === 'Bad Request Exception') {
      return status
    }
    return translateValidationText(title)
  }

  const messageValues = toStringList(data?.message)
  if (messageValues.length) {
    const translated = messageValues.map(translateValidationText)
    if (translated.length === 1) {
      const single = translated[0]
      if (single === 'Unauthorized' && STATUS_MAP[401]) return STATUS_MAP[401]
      if ((single === 'Forbidden' || single === 'Admin access required') && STATUS_MAP[403]) {
        return STATUS_MAP[403]
      }
      return single
    }
    return translated.join(' ')
  }

  if (status) {
    return status
  }

  if (err.status === 'FETCH_ERROR') {
    return 'Error de conexión. Verifica tu conexión a internet.'
  }

  if (err.status === 'PARSING_ERROR') {
    return 'Error al procesar la respuesta del servidor.'
  }

  return fallback
}
