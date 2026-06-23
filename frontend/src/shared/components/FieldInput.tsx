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
    'w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
  const disabledClass = 'disabled:bg-gray-100 disabled:cursor-not-allowed'

  const borderClass = readOnly
    ? 'border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed'
    : error
      ? 'border-red-500'
      : 'border-gray-300'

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
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
        {required && ' *'}
      </label>
      {input}
      {helpText && <p className="text-gray-400 text-xs mt-1">{helpText}</p>}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}
