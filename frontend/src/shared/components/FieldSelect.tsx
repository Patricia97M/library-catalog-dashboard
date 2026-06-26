import Select, { type SelectOption } from './Select'

interface FieldSelectProps {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  error?: string
  disabled?: boolean
  required?: boolean
  className?: string
  helpText?: string
}

export default function FieldSelect({
  name,
  label,
  value,
  onChange,
  options,
  error,
  disabled = false,
  required = false,
  className = '',
  helpText,
}: FieldSelectProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && ' *'}
      </label>
      <Select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        options={options}
        disabled={disabled}
        error={!!error}
        aria-label={label}
      />
      {helpText && <p className="mt-1.5 text-xs text-slate-500">{helpText}</p>}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  )
}
