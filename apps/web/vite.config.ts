import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// The shared contract (entities, rules, store, strings, config) lives at the repo root: ../../src → @shared.
const shared = fileURLToPath(new URL('../../src', import.meta.url))
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))

// Relative base so the built site works from any static host or sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: { alias: { '@shared': shared }, dedupe: ['react', 'react-dom'] },
  server: { fs: { allow: [repoRoot] } },
  build: {
    // The in-browser mock database (every entity's sample rows + the 192-screen catalog) ships in the main chunk
    // until lib/api.ts talks to a real backend; screens themselves are split per route.
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'] } },
    },
  },
})
