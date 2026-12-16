import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import config from '../../config';

const authBaseQuery = () =>
    fetchBaseQuery({
        baseUrl: `${config.API_URL}/auth`,
        credentials: 'include',
    });

// Admin session API. The API sets the HttpOnly `token` cookie.
export const authApi = createApi({
    reducerPath: 'authApi',
    baseQuery: authBaseQuery(),
    tagTypes: ['AdminSession'],
    endpoints: (builder) => ({
        adminLogin: builder.mutation({
            query: (userData) => ({
                url: '/admin/signin',
                method: 'POST',
                body: userData,
            }),
            invalidatesTags: ['AdminSession'],
        }),
        adminLogout: builder.mutation({
            query: () => ({
                url: '/admin/signout',
                method: 'POST',
            }),
            invalidatesTags: ['AdminSession'],
        }),
        adminMe: builder.query({
            query: () => ({
                url: '/admin/me',
                method: 'GET',
            }),
            providesTags: ['AdminSession'],
        }),
        adminChangePassword: builder.mutation({
            query: (userData) => ({
                url: '/admin/change-password',
                method: 'POST',
                body: userData,
            }),
            invalidatesTags: [],
        }),
    }),
});

// Customer session API. The API sets the HttpOnly `customer_token` cookie.
export const customerAuthApi = createApi({
    reducerPath: 'customerAuthApi',
    baseQuery: authBaseQuery(),
    tagTypes: ['CustomerSession', 'CustomerOrders'],
    endpoints: (builder) => ({
        customerLoginRequestOtp: builder.mutation({
            query: (body) => ({
                url: '/customer/login',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['CustomerSession'],
        }),
        customerVerifyOtp: builder.mutation({
            query: (body) => ({
                url: '/customer/verify-otp',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['CustomerSession'],
        }),
        customerResendOtp: builder.mutation({
            query: (body) => ({
                url: '/customer/resend-otp',
                method: 'POST',
                body,
            }),
            invalidatesTags: ['CustomerSession'],
        }),
        customerMe: builder.query({
            query: () => ({ url: '/customer/me', method: 'GET' }),
            providesTags: ['CustomerSession'],
        }),
        customerLogout: builder.mutation({
            query: () => ({ url: '/customer/signout', method: 'POST' }),
            invalidatesTags: ['CustomerSession', 'CustomerOrders'],
        }),
        customerOrders: builder.query({
            query: () => ({ url: '/customer/orders', method: 'GET' }),
            providesTags: ['CustomerOrders'],
        }),
        customerOrder: builder.query({
            query: (id) => ({ url: `/customer/orders/${id}`, method: 'GET' }),
            providesTags: ['CustomerOrders'],
        }),
    }),
});

export const {
    useAdminLoginMutation,
    useAdminLogoutMutation,
    useAdminMeQuery,
    useAdminChangePasswordMutation,
} = authApi;

export const {
    useCustomerLoginRequestOtpMutation,
    useCustomerVerifyOtpMutation,
    useCustomerResendOtpMutation,
    useCustomerMeQuery,
    useLazyCustomerMeQuery,
    useCustomerLogoutMutation,
    useCustomerOrdersQuery,
    useCustomerOrderQuery,
} = customerAuthApi;
