import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchData, postData } from "../utils/api";

export const fetchBouquets = createAsyncThunk(
    "bouquets/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchData("/api/bouquets");
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const createBouquet = createAsyncThunk(
    "bouquets/create",
    async (formData, { rejectWithValue }) => {
        try {
            const res = await postData("/api/bouquets", formData);
            return res.bouquet;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const updateBouquet = createAsyncThunk(
    "bouquets/update",
    async ({ id, formData }, { rejectWithValue }) => {
        try {
            const res = await postData(`/api/bouquets/${id}`, formData, { method: "PUT" });
            return res.bouquet;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const deleteBouquet = createAsyncThunk(
    "bouquets/delete",
    async (id, { rejectWithValue }) => {
        try {
            await postData(`/api/bouquets/${id}`, undefined, { method: "DELETE" });
            return id;
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const toggleLikeBouquet = createAsyncThunk(
    "bouquets/toggleLike",
    async (id, { rejectWithValue }) => {
        try {
            const res = await postData(`/api/bouquets/${id}/like`, {});
            return { id, liked: res.liked, totalLikes: res.totalLikes };
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

export const fetchBouquetLikes = createAsyncThunk(
    "bouquets/fetchLikes",
    async (id, { rejectWithValue }) => {
        try {
            return await fetchData(`/api/bouquets/${id}/likes`);
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

const bouquetsSlice = createSlice({
    name: "bouquets",
    initialState: {
        items: [],
        loading: false,
        error: null,
        likesModal: {
            open: false,
            loading: false,
            bouquetName: "",
            totalLikes: 0,
            users: [],
            error: null
        }
    },
    reducers: {
        closeLikesModal(state) {
            state.likesModal.open = false;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBouquets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBouquets.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchBouquets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(createBouquet.fulfilled, (state, action) => {
                if (action.payload) {
                    state.items.push(action.payload);
                }
            })
            .addCase(updateBouquet.fulfilled, (state, action) => {
                const updated = action.payload;
                if (!updated) return;
                const index = state.items.findIndex((b) => b.id === updated.id);
                if (index !== -1) {
                    state.items[index] = updated;
                }
            })
            .addCase(deleteBouquet.fulfilled, (state, action) => {
                state.items = state.items.filter((b) => b.id !== action.payload);
            })
            .addCase(toggleLikeBouquet.fulfilled, (state, action) => {
                const { id, liked, totalLikes } = action.payload;
                const bouquet = state.items.find((b) => b.id === id);
                if (bouquet) {
                    bouquet.liked = liked;
                    bouquet.totalLikes = totalLikes;
                }
            })
            .addCase(fetchBouquetLikes.pending, (state) => {
                state.likesModal.open = true;
                state.likesModal.loading = true;
                state.likesModal.error = null;
                state.likesModal.users = [];
            })
            .addCase(fetchBouquetLikes.fulfilled, (state, action) => {
                state.likesModal.loading = false;
                state.likesModal.bouquetName = action.payload.nom;
                state.likesModal.totalLikes = action.payload.totalLikes;
                state.likesModal.users = action.payload.users || [];
            })
            .addCase(fetchBouquetLikes.rejected, (state, action) => {
                state.likesModal.loading = false;
                state.likesModal.error = action.payload;
            });
    }
});

export const { closeLikesModal } = bouquetsSlice.actions;
export default bouquetsSlice.reducer;
