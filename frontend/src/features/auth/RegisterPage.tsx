import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useRegisterMutation } from './authApi'
import { useAuth } from '../../hooks/useAuth'
import ErrorAlert from '../../shared/components/ErrorAlert'
import FieldInput from '../../shared/components/FieldInput'
import { getErrorMessage } from '../../utils/errorMessages'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [register, { isLoading }] = useRegisterMutation()
  const { login: setCredentials } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const result = await register({ email, password }).unwrap()
      setCredentials(result)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Error al registrarse.'))
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-2 text-center">Catálogo de Librería</h1>
        <p className="text-sm text-gray-500 mb-6 text-center">Crear una cuenta nueva</p>
        {error && <div className="mb-4"><ErrorAlert message={error} /></div>}
        <div className="space-y-4">
          <FieldInput
            name="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <FieldInput
            name="password"
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 mt-4"
        >
          {isLoading ? 'Registrando...' : 'Registrarse'}
        </button>
        <p className="text-sm text-gray-500 mt-4 text-center">
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-800">
            Iniciar sesión
          </Link>
        </p>
      </form>
    </div>
  )
}
