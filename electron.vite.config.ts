import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    plugins: [react()],
    // Every font file stays a file of its own: the Content-Security-Policy blocks fonts inlined as data: URLs.
    build: { assetsInlineLimit: 0 }
  }
})
