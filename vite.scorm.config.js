import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// v3 is built on its own: relative paths, one plain script, fonts included.
// An LMS serves it from an unknown folder, so nothing may point outside the package.
export default defineConfig({
  root: 'v3',
  base: './',
  plugins: [
    react(),
    {
      name: 'plain-script',
      enforce: 'post',
      transformIndexHtml: (html) => html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin/g, ''),
    },
  ],
  build: {
    outDir: '../dist/v3',
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: { output: { format: 'iife' } },
  },
})
