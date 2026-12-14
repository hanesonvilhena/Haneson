import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
export default defineConfig({ plugins: [react(), tailwindcss()], base: './', build: {
  manifest: true,
  rolldownOptions: { input: { main: fileURLToPath(new URL('./index.html', import.meta.url)), case: fileURLToPath(new URL('./src/case/main.tsx', import.meta.url)) } },
} })
