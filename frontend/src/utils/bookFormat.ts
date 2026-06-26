import { Format } from '../types/api'

export type FormatOption = { value: string; label: string }

export const ALL_FORMAT_OPTIONS: FormatOption[] = [
  { value: Format.HARDCOVER, label: 'Tapa dura' },
  { value: Format.PAPERBACK, label: 'Tapa blanda' },
  { value: Format.EBOOK, label: 'Digital' },
]

export const PHYSICAL_FORMAT_OPTIONS: FormatOption[] = [
  { value: Format.HARDCOVER, label: 'Tapa dura' },
  { value: Format.PAPERBACK, label: 'Tapa blanda' },
]

export const DIGITAL_FORMAT_OPTIONS: FormatOption[] = [
  { value: Format.EBOOK, label: 'Digital' },
]

export function getFormatLabel(format: string): string {
  switch (format) {
    case Format.HARDCOVER:
      return 'Tapa dura'
    case Format.PAPERBACK:
      return 'Tapa blanda'
    case Format.EBOOK:
      return 'Digital'
    default:
      return format
  }
}

export function getFormatLabelFromBook(
  format: string,
  stockType?: string,
): string {
  if (stockType === 'DIGITAL') return 'Digital'
  return getFormatLabel(format)
}
