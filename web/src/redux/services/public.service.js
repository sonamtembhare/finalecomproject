import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import config from '../../config'

export const publicApi = createApi({
  reducerPath: 'publicApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${config.API_URL}/public`,
    credentials: 'include',
  }),
  tagTypes: ['Product', 'Cart', 'Order'],
  endpoints: (builder) => ({
    getHome: builder.query({
      query: () => '/home',
      providesTags: ['Product'],
    }),
    getProducts: builder.query({
      query: (args = {}) => {
        const params = {}
        if (args.search) params.search = args.search
        if (args.category) params.category = args.category
        if (args.sort) params.sort = args.sort
        if (args.limit) params.limit = args.limit
        if (args.offset) params.offset = args.offset
        return { url: '/products', params }
      },
      providesTags: ['Product'],
    }),
    getProduct: builder.query({
      query: (id) => `/products/${id}`,
      providesTags: ['Product'],
    }),
    getCart: builder.query({
      query: () => '/cart',
      providesTags: ['Cart'],
    }),
    addCartItem: builder.mutation({
      query: (body) => ({
        url: '/cart/items',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/cart/items/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: builder.mutation({
      query: (id) => ({
        url: `/cart/items/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
    clearCart: builder.mutation({
      query: () => ({
        url: '/cart',
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
    createOrder: builder.mutation({
      query: ({ customer, idempotencyKey }) => ({
        url: '/orders',
        method: 'POST',
        body: { customer },
        headers: { 'Idempotency-Key': idempotencyKey },
      }),
      invalidatesTags: ['Cart', 'Order'],
    }),
    getOrder: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: ['Order'],
    }),
  }),
})

export const {
  useGetHomeQuery,
  useGetProductsQuery,
  useGetProductQuery,
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useCreateOrderMutation,
  useGetOrderQuery,
} = publicApi
