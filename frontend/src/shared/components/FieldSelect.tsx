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
}: FieldSelectProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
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
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}
