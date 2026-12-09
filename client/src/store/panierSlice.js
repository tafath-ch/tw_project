import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { postData } from "../utils/api";

export const validerAchat = createAsyncThunk(
    "panier/validerAchat",
    async (_, { getState, rejectWithValue }) => {
        const { auth, panier } = getState();

        if (!auth.isAuthenticated || !auth.token) {
            return rejectWithValue("Veuillez vous connecter avant de valider votre achat.");
        }

        if (panier.items.length === 0) {
            return rejectWithValue("Votre panier est vide.");
        }

        try {
            const payload = {
                token: auth.token,
                bouquets: panier.items.map((item) => ({
                    bouquetId: item.bouquet.id,
                    quantite: item.quantite
                }))
            };
            return await postData("/api/commandes", payload);
        } catch (err) {
            return rejectWithValue(err.message);
        }
    }
);

const panierSlice = createSlice({
    name: "panier",
    initialState: {
        items: [],
        isOpen: false,
        submitting: false,
        error: null,
        lastOrder: null
    },
    reducers: {
        openPanier(state) {
            state.isOpen = true;
            state.error = null;
        },
        closePanier(state) {
            state.isOpen = false;
            state.error = null;
        },
        addToCart(state, action) {
            const bouquet = action.payload;
            const existing = state.items.find((i) => i.bouquet.id === bouquet.id);
            if (existing) {
                existing.quantite += 1;
            } else {
                state.items.push({ bouquet, quantite: 1 });
            }
            state.lastOrder = null;
        },
        updateCartQuantity(state, action) {
            const { bouquetId, quantite } = action.payload;
            if (quantite <= 0) {
                state.items = state.items.filter((i) => i.bouquet.id !== bouquetId);
                return;
            }
            const item = state.items.find((i) => i.bouquet.id === bouquetId);
            if (item) {
                item.quantite = quantite;
            }
        },
        removeFromCart(state, action) {
            state.items = state.items.filter((i) => i.bouquet.id !== action.payload);
        },
        clearCart(state) {
            state.items = [];
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(validerAchat.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(validerAchat.fulfilled, (state, action) => {
                state.submitting = false;
                state.items = [];
                state.lastOrder = action.payload.transaction;
            })
            .addCase(validerAchat.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload || "Erreur lors de la validation du panier.";
            });
    }
});

export const {
    openPanier,
    closePanier,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = panierSlice.actions;

export default panierSlice.reducer;
