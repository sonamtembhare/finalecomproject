import { createSlice } from '@reduxjs/toolkit';
import { customerAuthApi } from '../services/auth.service';

const readStoredCustomer = () => {
    try {
        return JSON.parse(localStorage.getItem('ecom-customer'));
    } catch {
        return null;
    }
};

const clearSessionOnAuthError = (state, { payload }) => {
    if (payload?.status === 401 || payload?.status === 403) {
        state.user = null;
        localStorage.removeItem('ecom-customer');
    }
};

const customerAuthSlice = createSlice({
    name: 'customerAuthSlice',
    initialState: { user: readStoredCustomer() },
    reducers: {},
    extraReducers: (builder) =>
        builder
            .addMatcher(customerAuthApi.endpoints.customerVerifyOtp.matchFulfilled, (state, { payload }) => {
                state.user = payload.result; // from backend
                localStorage.setItem('ecom-customer', JSON.stringify(payload.result));
            })
            .addMatcher(customerAuthApi.endpoints.customerMe.matchFulfilled, (state, { payload }) => {
                state.user = payload.result;
                localStorage.setItem('ecom-customer', JSON.stringify(payload.result));
            })
            .addMatcher(customerAuthApi.endpoints.customerLogout.matchFulfilled, (state) => {
                state.user = null;
                localStorage.removeItem('ecom-customer');
            })
            .addMatcher(customerAuthApi.endpoints.customerMe.matchRejected, clearSessionOnAuthError)
            .addMatcher(customerAuthApi.endpoints.customerOrders.matchRejected, clearSessionOnAuthError)
            .addMatcher(customerAuthApi.endpoints.customerOrder.matchRejected, clearSessionOnAuthError),
});

export default customerAuthSlice.reducer;
