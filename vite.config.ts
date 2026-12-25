import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { contentIndex } from './scripts/content-index.ts'

export default defineConfig({
  // GitHub Pages phục vụ site ở /<tên-repo>/, workflow deploy đặt biến này khi build.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), contentIndex()],
  worker: { format: 'es' },
  // Môi trường Python để kiểm tra bài học có hàng nghìn file, máy chủ dev không cần theo dõi.
  server: { watch: { ignored: ['**/.venv/**'] } },
})
