import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { postData } from "../utils/api";
import { loginUser, verifyToken, logoutUser } from "./authSlice";
import { fetchBouquets } from "./bouquetsSlice";

const CART_STORAGE_PREFIX = "fleurexpress_panier_user_";

function loadUserCart(userId) {
    if (!userId) return [];
    try {
        const raw = localStorage.getItem(`${CART_STORAGE_PREFIX}${userId}`);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveUserCart(userId, items) {
    if (!userId) return;
    try {
        if (!items || items.length === 0) {
            localStorage.removeItem(`${CART_STORAGE_PREFIX}${userId}`);
        } else {
            localStorage.setItem(`${CART_STORAGE_PREFIX}${userId}`, JSON.stringify(items));
        }
    } catch {
        // Ignorer si localStorage indisponible
    }
}

export const validerAchat = createAsyncThunk(
    "panier/validerAchat",
    async (_, { getState, rejectWithValue }) => {
        const { auth, panier } = getState();

        if (!auth.isAuthenticated || !auth.user) {
            return rejectWithValue("Veuillez vous connecter avant de valider votre achat.");
        }

        if (panier.items.length === 0) {
            return rejectWithValue("Votre panier est vide.");
        }

        try {
            const payload = {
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
        activeUserId: null,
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
            saveUserCart(state.activeUserId, state.items);
        },
        addItemsToCart(state, action) {
            const entries = Array.isArray(action.payload) ? action.payload : [];
            for (const entry of entries) {
                const bouquet = entry?.bouquet;
                const quantite = Number(entry?.quantite || 0);
                if (!bouquet || !Number.isInteger(quantite) || quantite <= 0) continue;
                const existing = state.items.find((i) => i.bouquet.id === bouquet.id);
                if (existing) {
                    existing.quantite += quantite;
                } else {
                    state.items.push({ bouquet, quantite });
                }
            }
            state.lastOrder = null;
            saveUserCart(state.activeUserId, state.items);
        },
        updateCartQuantity(state, action) {
            const { bouquetId, quantite } = action.payload;
            if (quantite <= 0) {
                state.items = state.items.filter((i) => i.bouquet.id !== bouquetId);
            } else {
                const item = state.items.find((i) => i.bouquet.id === bouquetId);
                if (item) {
                    item.quantite = quantite;
                }
            }
            saveUserCart(state.activeUserId, state.items);
        },
        removeFromCart(state, action) {
            state.items = state.items.filter((i) => i.bouquet.id !== action.payload);
            saveUserCart(state.activeUserId, state.items);
        },
        clearCart(state) {
            state.items = [];
            saveUserCart(state.activeUserId, []);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.fulfilled, (state, action) => {
                const userId = action.payload?.user?.id || null;
                state.activeUserId = userId;
                state.items = loadUserCart(userId);
                state.lastOrder = null;
                state.error = null;
            })
            .addCase(verifyToken.fulfilled, (state, action) => {
                const userId = action.payload?.id || null;
                state.activeUserId = userId;
                state.items = loadUserCart(userId);
            })
            .addCase(verifyToken.rejected, (state) => {
                state.activeUserId = null;
                state.items = [];
                state.lastOrder = null;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                // On vide l'affichage Redux sans supprimer la sauvegarde localStorage de l'utilisateur
                state.activeUserId = null;
                state.items = [];
                state.lastOrder = null;
                state.isOpen = false;
                state.error = null;
            })
            .addCase(fetchBouquets.fulfilled, (state, action) => {
                if (!state.activeUserId || !Array.isArray(action.payload)) return;
                const byId = new Map(action.payload.map((b) => [b.id, b]));
                state.items = state.items
                    .filter((item) => byId.has(item.bouquet.id))
                    .map((item) => ({
                        ...item,
                        bouquet: byId.get(item.bouquet.id)
                    }));
                saveUserCart(state.activeUserId, state.items);
            })
            .addCase(validerAchat.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(validerAchat.fulfilled, (state, action) => {
                state.submitting = false;
                state.items = [];
                state.lastOrder = action.payload.transaction;
                saveUserCart(state.activeUserId, []);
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
    addItemsToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = panierSlice.actions;

export default panierSlice.reducer;
