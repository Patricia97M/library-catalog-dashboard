interface FieldInputProps {
  name: string
  label: string
  value: string | number
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
  disabled?: boolean
  type?: string
  required?: boolean
  placeholder?: string
  min?: number | string
  max?: number | string
  step?: number | string
  maxLength?: number
  helpText?: string
  readOnly?: boolean
  className?: string
}

export default function FieldInput({
  name,
  label,
  value,
  onChange,
  error,
  disabled = false,
  type = 'text',
  required = false,
  placeholder,
  min,
  max,
  step,
  maxLength,
  helpText,
  readOnly = false,
  className = '',
}: FieldInputProps) {
  const baseClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
  const disabledClass = 'disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed'

  const borderClass = readOnly
    ? 'border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed'
    : error
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/10'
      : 'border-slate-200'

  const inputClass = `${baseClass} ${disabledClass} ${borderClass} ${className}`

  const input = (
    <input
      id={name}
      name={name}
      type={readOnly ? 'text' : type}
      value={value}
      onChange={onChange}
      disabled={readOnly || disabled}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      maxLength={maxLength}
      className={inputClass}
    />
  )

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && ' *'}
      </label>
      {input}
      {helpText && <p className="mt-1.5 text-xs text-slate-500">{helpText}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}
