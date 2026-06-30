import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

const singleFile = process.env.SINGLE_FILE === "1";

export default defineConfig({
  plugins: singleFile ? [react(), viteSingleFile()] : [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8787"
    }
  }
});
