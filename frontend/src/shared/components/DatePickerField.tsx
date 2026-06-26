import { useCallback, useMemo } from 'react'
import Flatpickr from 'react-flatpickr'
import 'flatpickr/dist/themes/airbnb.css'

interface DatePickerFieldProps {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  disabled?: boolean
  required?: boolean
  placeholder?: string
  helpText?: string
  className?: string
}

export default function DatePickerField({
  name,
  label,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  placeholder = 'Seleccionar fecha',
  helpText,
  className = '',
}: DatePickerFieldProps) {
  const hasError = Boolean(error)

  const options = useMemo(
    () => ({
      allowInput: true,
      dateFormat: 'Y-m-d',
      disableMobile: true,
      clickOpens: !disabled,
    }),
    [disabled],
  )

  const handleChange = useCallback(
    (_dates: Date[], dateString: string) => {
      onChange(dateString)
    },
    [onChange],
  )

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400'

  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && ' *'}
      </label>

      <div className="relative">
        <Flatpickr
          id={name}
          name={name}
          value={value || undefined}
          options={options}
          placeholder={placeholder}
          className={`${inputClass} ${hasError ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10' : ''}`}
          disabled={disabled}
          onChange={handleChange}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-400">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 2.75V5M16 2.75V5M4.5 9h15M6.25 4.75h11.5A1.75 1.75 0 0 1 19.5 6.5v11A1.75 1.75 0 0 1 17.75 19.25H6.25A1.75 1.75 0 0 1 4.5 17.5v-11a1.75 1.75 0 0 1 1.75-1.75Z" />
          </svg>
        </span>
      </div>

      {helpText && <p className="mt-1.5 text-xs text-slate-500">{helpText}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}
