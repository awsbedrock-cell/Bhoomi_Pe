import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base so the built site works from any static host or sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // The in-browser mock database (every entity's sample rows + the 192-screen catalog) ships in the main chunk
    // until lib/api.ts talks to a real backend; screens themselves are split per route.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'] } },
    },
  },
})
