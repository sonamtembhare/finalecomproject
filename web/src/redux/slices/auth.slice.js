import { createSlice } from '@reduxjs/toolkit';
import { authApi } from '../services/auth.service';

const readStoredUser = () => {
    try {
        return JSON.parse(localStorage.getItem('ecom-user'));
    } catch {
        return null;
    }
};

const authSlice = createSlice({
    name: 'authSlice',
    initialState: { user: readStoredUser() },
    reducers: {},
    extraReducers: (builder) =>
        builder
            .addMatcher(authApi.endpoints.adminLogin.matchFulfilled, (state, { payload }) => {
                state.user = payload.result; // from backend
                localStorage.setItem('ecom-user', JSON.stringify(payload.result));
            })
            .addMatcher(authApi.endpoints.adminMe.matchFulfilled, (state, { payload }) => {
                state.user = payload.result;
                localStorage.setItem('ecom-user', JSON.stringify(payload.result));
            })
            .addMatcher(authApi.endpoints.adminLogout.matchFulfilled, (state) => {
                state.user = null;
                localStorage.removeItem('ecom-user');
            })
            .addMatcher(authApi.endpoints.adminMe.matchRejected, (state, { payload }) => {
                if (payload?.status === 401 || payload?.status === 403) {
                    state.user = null;
                    localStorage.removeItem('ecom-user');
                }
            }),
});

export default authSlice.reducer;
