import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    //   proxy: {
    //     "/api": "http://localhost:8000",
    //     "/uploads": "http://localhost:8000",
    // },
    proxy: {
      "/api": "https://api.alfouzteam.com/",
      "/uploads": "https://api.alfouzteam.com/",
    },
    },
})
