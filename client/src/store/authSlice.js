import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchData, postData } from "../utils/api";

export const loginUser = createAsyncThunk(
    "auth/login",
    async ({ login, password }, { rejectWithValue }) => {
        try {
            return await postData("/api/user", { login, password });
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const verifyToken = createAsyncThunk(
    "auth/verifyToken",
    async (_, { rejectWithValue }) => {
        try {
            const data = await fetchData("/api/user/me");
            return data.user;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const logoutUser = createAsyncThunk(
    "auth/logout",
    async () => {
        try {
            await postData("/api/user/logout", {});
        } catch {
            // Même si le serveur renvoie une erreur réseau, on nettoie l'état Redux
        }
        return true;
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        role: null,
        token: null,
        isAuthenticated: false,
        authChecked: false,
        bouquetsLikes: [],
        loading: false,
        error: null
    },
    reducers: {
        clearAuthError(state) {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.role = action.payload.user?.role || null;
                state.token = action.payload.token || null;
                state.isAuthenticated = true;
                state.authChecked = true;
                state.bouquetsLikes = action.payload.bouquetsLikes || [];
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Échec de la connexion.";
            })
            .addCase(verifyToken.fulfilled, (state, action) => {
                state.user = action.payload;
                state.role = action.payload?.role || null;
                state.isAuthenticated = true;
                state.authChecked = true;
            })
            .addCase(verifyToken.rejected, (state) => {
                state.user = null;
                state.role = null;
                state.token = null;
                state.isAuthenticated = false;
                state.authChecked = true;
                state.bouquetsLikes = [];
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.role = null;
                state.token = null;
                state.isAuthenticated = false;
                state.authChecked = true;
                state.bouquetsLikes = [];
                state.error = null;
            });
    }
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
