import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Local development: forward API calls to the Express server.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    // server/ has its own node:test suite (npm --prefix server test).
    exclude: [...configDefaults.exclude, 'server/**'],
  },
})
