import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '../store'
import { logout } from '../store/authSlice'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

function isTokenExpiredPayload(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false

  const payload = data as Record<string, unknown>
  const values = [payload.detail, payload.title, payload.message, payload.type]
    .filter((value): value is string => typeof value === 'string')
    .join(' ')
    .toLowerCase()

  return values.includes('invalid or expired token') || values.includes('expired token')
}

const baseQueryWithSessionExpiry: typeof rawBaseQuery = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions)

  if ('error' in result && result.error) {
    const status = result.error.status
    const token = (api.getState() as RootState).auth.token

    if (status === 401 && token && isTokenExpiredPayload(result.error.data)) {
      api.dispatch(logout())
      sessionStorage.setItem('sessionExpired', '1')
      window.location.assign('/login')
    }
  }

  return result
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithSessionExpiry,
  tagTypes: ['Book', 'Books', 'Dashboard'],
  endpoints: () => ({}),
})
