import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))
// The phone's parts run as react-native-web in jsdom; the router, the safe area and the map drawing are stubs.
export default defineConfig({
  esbuild: { jsx: 'automatic', jsxImportSource: 'react' },
  plugins: [{ name: 'assets', enforce: 'pre', load: (id) => (/\.(jpg|png)$/.test(id) ? `export default ${JSON.stringify(id.split('/').pop())}` : undefined), transform: (code, id) => (id.replaceAll('\\', '/').endsWith('src/lib/images.ts') ? code.replace(/require\('([^']+)'\)/g, "({ uri: '$1' })") : undefined) }],
  resolve: {
    alias: [
      { find: '@shared', replacement: at('../../src') },
      { find: '@mobile', replacement: at('./src') },
      { find: 'react-native-svg', replacement: at('./tests/stubs/svg.tsx') },
      { find: 'react-native-safe-area-context', replacement: at('./tests/stubs/safe-area.tsx') },
      { find: 'expo-router', replacement: at('./tests/stubs/expo-router.ts') },
      { find: /^react-native$/, replacement: 'react-native-web' },
    ],
    dedupe: ['react', 'react-dom'],
  },
  test: { include: ['tests/**/*.test.{ts,tsx}'], environment: 'node', setupFiles: ['tests/setup.ts'] },
})
