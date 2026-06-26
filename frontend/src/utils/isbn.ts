export function normalizeIsbn13(value: string): string {
  return value.replace(/[-\s]/g, '')
}

export function isValidIsbn13(value: string): boolean {
  const cleaned = normalizeIsbn13(value)

  if (!/^\d{13}$/.test(cleaned)) {
    return false
  }

  let sum = 0
  for (let i = 0; i < 12; i += 1) {
    sum += Number(cleaned[i]) * (i % 2 === 0 ? 1 : 3)
  }

  const checkDigit = (10 - (sum % 10)) % 10
  return checkDigit === Number(cleaned[12])
}
