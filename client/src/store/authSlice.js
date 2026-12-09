import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchData, postData } from "../utils/api";

const STORAGE_KEY = "fleurexpress_auth";

function loadSavedAuth() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { user: null, token: null, isAuthenticated: false };
        const parsed = JSON.parse(raw);
        if (parsed?.token && parsed?.user) {
            return {
                user: parsed.user,
                token: parsed.token,
                isAuthenticated: true
            };
        }
    } catch {
        // Ignorer une sauvegarde corrompue
    }
    return { user: null, token: null, isAuthenticated: false };
}

function saveAuth(user, token) {
    try {
        if (user && token) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    } catch {
        // Ignorer si localStorage indisponible
    }
}

export const loginUser = createAsyncThunk(
    "auth/login",
    async ({ login, password }, { rejectWithValue }) => {
        try {
            const data = await postData("/api/user", { login, password });
            saveAuth(data.user, data.token);
            return data;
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
            saveAuth(null, null);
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
            // Même si le serveur renvoie une erreur réseau, on nettoie l'état local
        } finally {
            saveAuth(null, null);
        }
        return true;
    }
);

const initial = loadSavedAuth();

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: initial.user,
        token: initial.token,
        isAuthenticated: initial.isAuthenticated,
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
                state.token = action.payload.token;
                state.isAuthenticated = true;
                state.bouquetsLikes = action.payload.bouquetsLikes || [];
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Échec de la connexion.";
            })
            .addCase(verifyToken.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
            })
            .addCase(verifyToken.rejected, (state) => {
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                state.bouquetsLikes = [];
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                state.bouquetsLikes = [];
                state.error = null;
            });
    }
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
