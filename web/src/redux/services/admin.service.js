import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import config from '../../config';

export const adminApi = createApi({
    reducerPath: 'adminApi',
    baseQuery: fetchBaseQuery({
        baseUrl: `${config.API_URL}/admin`,
        credentials: 'include',
    }),
    tagTypes: ['Product', 'Customer', 'Order', 'Stats'],
    endpoints: (builder) => ({
        getStats: builder.query({
            query: () => ({
                url: '/stats',
                method: 'GET'
            }),
            providesTags: ['Stats']
        }),
        readProduct: builder.query({
            query: () => ({
                url: '/product',
                method: 'GET'
            }),
            providesTags: ['Product']
        }),

        createProduct: builder.mutation({
            query: (productData) => ({
                url: '/product',
                method: 'POST',
                body: productData
            }),
            invalidatesTags: ['Product']
        }),
        modifyProduct: builder.mutation({
            query: ({ id, productData }) => ({
                url: `/product/${id}`,
                method: 'PUT',
                body: productData
            }),
            invalidatesTags: ['Product']
        }),
        removeProduct: builder.mutation({
            query: (id) => ({
                url: `/product/${id}`,
                method: 'DELETE'
            }),
            invalidatesTags: ['Product']
        }),
        readCustomers: builder.query({
            keepPreviousData: true,
            query: (args = {}) => {
                const params = {}
                if (args.search) params.search = args.search
                if (args.status) params.status = args.status
                if (args.limit) params.limit = args.limit
                if (args.offset) params.offset = args.offset
                return { url: '/customers', method: 'GET', params }
            },
            providesTags: ['Customer']
        }),
        readCustomer: builder.query({
            query: (id) => ({
                url: `/customers/${id}`,
                method: 'GET'
            }),
            providesTags: ['Customer']
        }),
        updateCustomerStatus: builder.mutation({
            query: ({ id, status }) => ({
                url: `/customers/${id}/status`,
                method: 'PATCH',
                body: { status }
            }),
            invalidatesTags: ['Customer']
        }),
        readOrders: builder.query({
            keepPreviousData: true,
            query: (args = {}) => {
                const params = {}
                if (args.search) params.search = args.search
                if (args.status) params.status = args.status
                if (args.limit) params.limit = args.limit
                if (args.offset) params.offset = args.offset
                return { url: '/orders', method: 'GET', params }
            },
            providesTags: ['Order']
        }),
        readOrder: builder.query({
            query: (id) => ({
                url: `/orders/${id}`,
                method: 'GET'
            }),
            providesTags: ['Order']
        }),
        updateOrderStatus: builder.mutation({
            query: ({ id, status }) => ({
                url: `/orders/${id}/status`,
                method: 'PATCH',
                body: { status }
            }),
            invalidatesTags: ['Order']
        }),
    })
});

export const {
    useGetStatsQuery,
    useReadProductQuery,
    useCreateProductMutation,
    useModifyProductMutation,
    useRemoveProductMutation,
    useReadCustomersQuery,
    useReadCustomerQuery,
    useUpdateCustomerStatusMutation,
    useReadOrdersQuery,
    useReadOrderQuery,
    useUpdateOrderStatusMutation
} = adminApi;
