interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  message?: string
}

export default function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-[3px]',
  }

  return (
    <div className="flex flex-col items-center justify-center py-14">
      <div
        className={`animate-spin rounded-full border border-blue-500/20 border-t-blue-600 ${sizeClasses[size]}`}
      />
      {message && <p className="mt-3 text-sm text-slate-500">{message}</p>}
    </div>
  )
}
