import { baseApi } from '../../api/baseApi'
import type {
  Book,
  CreateBookDto,
  UpdateBookDto,
  UpdateStockDto,
  PaginatedResponse,
} from '../../types/api'

interface BooksQueryParams {
  page?: number
  limit?: number
  author?: string
  category?: string
  status?: string
  stockType?: string
  minPrice?: number
  maxPrice?: number
  search?: string
  sortBy?: string
  order?: string
}

const booksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBooks: builder.query<PaginatedResponse<Book>, BooksQueryParams | void>({
      query: (params) => ({
        url: '/books',
        params: params ?? undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ id }) => ({ type: 'Book' as const, id })),
              { type: 'Books' as const, id: 'LIST' },
            ]
          : [{ type: 'Books' as const, id: 'LIST' }],
    }),

    getBook: builder.query<Book, string>({
      query: (id) => `/books/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Book', id }],
    }),

    createBook: builder.mutation<Book, CreateBookDto>({
      query: (body) => ({
        url: '/books',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Books', id: 'LIST' }],
    }),

    updateBook: builder.mutation<Book, { id: string; data: UpdateBookDto }>({
      query: ({ id, data }) => ({
        url: `/books/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Book', id },
        { type: 'Books', id: 'LIST' },
      ],
    }),

    deleteBook: builder.mutation<void, string>({
      query: (id) => ({
        url: `/books/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Books', id: 'LIST' }],
    }),

    updateStock: builder.mutation<Book, { id: string; data: UpdateStockDto }>({
      query: ({ id, data }) => ({
        url: `/books/${id}/stock`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Book', id },
        { type: 'Books', id: 'LIST' },
      ],
    }),

    discontinueBook: builder.mutation<Book, string>({
      query: (id) => ({
        url: `/books/${id}/discontinue`,
        method: 'PATCH',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Book', id },
        { type: 'Books', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetBooksQuery,
  useGetBookQuery,
  useCreateBookMutation,
  useUpdateBookMutation,
  useDeleteBookMutation,
  useUpdateStockMutation,
  useDiscontinueBookMutation,
} = booksApi
