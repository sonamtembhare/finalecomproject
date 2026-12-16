import { configureStore } from '@reduxjs/toolkit';
import { authApi, customerAuthApi } from './services/auth.service';
import authSlice from './slices/auth.slice';
import customerAuthSlice from './slices/customerAuth.slice';
import { adminApi } from './services/admin.service';
import { publicApi } from './services/public.service';

const reduxStore = configureStore({
    reducer: {
        [authApi.reducerPath]: authApi.reducer,
        [customerAuthApi.reducerPath]: customerAuthApi.reducer,
        [adminApi.reducerPath]: adminApi.reducer,
        [publicApi.reducerPath]: publicApi.reducer,
        auth: authSlice,
        customerAuth: customerAuthSlice,
    },
    middleware: (defaultMiddleware) =>
        defaultMiddleware().concat(
            authApi.middleware,
            customerAuthApi.middleware,
            adminApi.middleware,
            publicApi.middleware,
        ),
});

export default reduxStore;
