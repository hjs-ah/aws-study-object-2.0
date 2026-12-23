import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two pages: the landing page at / and the v2 learning object at /v2/
export default defineConfig({
  plugins: [react()],
  build: { rollupOptions: { input: { main: 'index.html', v2: 'v2/index.html' } } },
})
