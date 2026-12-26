import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const shared = fileURLToPath(new URL('../../src', import.meta.url))

// Test layers live under tests/<layer>/ (unit, component, integration, contract, crud, auth, rbac, business).
// Component tests opt into jsdom with a `// @vitest-environment jsdom` header. e2e runs in a real browser via `npm run test:e2e` (Playwright).
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@shared': shared }, dedupe: ['react', 'react-dom'] },
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    environment: 'node',
    setupFiles: ['tests/setup.ts'],
    reporters: ['default'],
  },
})
