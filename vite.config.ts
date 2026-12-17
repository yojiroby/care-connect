import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === 'true' ? '/care-connect/' : '/',
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
})
