import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  base: "/",
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    // Keep the previous browser target while moving from Rollup to Rolldown.
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
            { name: 'vendor-auth', test: /node_modules[\\/]@auth0[\\/]/ },
            { name: 'vendor-ui', test: /node_modules[\\/]@radix-ui[\\/]/ },
            { name: 'vendor-utils', test: /node_modules[\\/](clsx|tailwind-merge|class-variance-authority)[\\/]/ },
            { name: 'vendor-motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
            { name: 'vendor-icons', test: /node_modules[\\/](lucide-react|react-icons)[\\/]/ },
          ],
        },
      },
    },
  },
})
