import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages phục vụ site ở /<tên-repo>/, workflow deploy đặt biến này khi build.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  worker: { format: 'es' },
})
