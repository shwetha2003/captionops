import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [tailwindcss()],
  build: mode === 'offline'
    ? { outDir: 'dist-offline', copyPublicDir: false }
    : { rollupOptions: { input: ['index.html', 'legacy.html'] } },
}))
