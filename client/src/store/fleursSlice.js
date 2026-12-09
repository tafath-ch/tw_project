import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchData } from "../utils/api";

export const fetchFleurs = createAsyncThunk(
    "fleurs/fetchAll",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchData("/api/fleurs");
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

const fleursSlice = createSlice({
    name: "fleurs",
    initialState: {
        items: [],
        loading: false,
        error: null
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFleurs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchFleurs.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchFleurs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export default fleursSlice.reducer;
