import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react()],
    root: __dirname,
    build: {
        outDir: path.resolve(__dirname, "dist"),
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
