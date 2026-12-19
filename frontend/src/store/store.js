import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import bouquetsReducer from "./bouquetsSlice";
import fleursReducer from "./fleursSlice";
import panierReducer from "./panierSlice";
import { setTokenGetter } from "../utils/api";

const store = configureStore({
    reducer: {
        auth: authReducer,
        bouquets: bouquetsReducer,
        fleurs: fleursReducer,
        panier: panierReducer
    }
});

// Permet à fetchData et postData d'ajouter automatiquement le JWT depuis l'état Redux
setTokenGetter(() => store.getState().auth?.token || null);

export default store;
