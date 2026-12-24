import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite config: React plugin, Tailwind v4 plugin and Vitest settings.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Storage and theme logic is pure JavaScript, so tests run in Node with fake storage.
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
