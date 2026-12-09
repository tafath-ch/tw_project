import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    root: "client",
    build: {
        outDir: "../dist",
        assetsDir: "bundle",
        emptyOutDir: true
    },
    server: {
        port: 5173,
        proxy: {
            "/api": "http://localhost:5000",
            "/fleurs": "http://localhost:5000",
            "/assets": "http://localhost:5000",
            "/css": "http://localhost:5000",
            "/js": "http://localhost:5000"
        }
    }
});
