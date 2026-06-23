import { useSelector, useDispatch } from 'react-redux'
import type { RootState } from '../store'
import { logout, setCredentials } from '../store/authSlice'
import type { AuthResponse } from '../types/api'

export function useAuth() {
  const dispatch = useDispatch()
  const { token, user } = useSelector((s: RootState) => s.auth)

  return {
    isAuthenticated: !!token,
    user,
    token,
    login: (data: AuthResponse) => dispatch(setCredentials({ token: data.token, user: data.user })),
    logout: () => dispatch(logout()),
  }
}
