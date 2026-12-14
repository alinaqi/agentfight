import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    target: 'es2022',
    reportCompressedSize: true,
    minify: 'esbuild'
  },
  server: {
    port: 5173
  }
})
