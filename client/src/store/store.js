import { configureStore } from "@reduxjs/toolkit";
import bouquetsReducer from "./bouquetsSlice";
import fleursReducer from "./fleursSlice";

const store = configureStore({
    reducer: {
        bouquets: bouquetsReducer,
        fleurs: fleursReducer
    }
});

export default store;
