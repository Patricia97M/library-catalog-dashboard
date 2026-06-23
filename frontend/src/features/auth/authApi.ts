import { baseApi } from '../../api/baseApi'
import type { AuthResponse, LoginDto, RegisterDto } from '../../types/api'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginDto>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: builder.mutation<AuthResponse, RegisterDto>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
  }),
})

export const { useLoginMutation, useRegisterMutation } = authApi
