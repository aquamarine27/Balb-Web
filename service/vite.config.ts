import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true,
    // бекенд без CORS 
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://127.0.0.1',
        headers: { host: 'api.localhost' },
      },
    },
  },
  plugins: [react()],
})
