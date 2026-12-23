import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { apiLocale } from './api/vitePlugin.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiLocale()],
})
