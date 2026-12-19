import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';


export default defineConfig({
  server: {
    host: true,
    // бекенд без CORS 
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://127.0.0.1',
        headers: { host: 'api.localhost' },
        // куки для localhost
        cookieDomainRewrite: '',
      },
    },
  },
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/, priority: 20 },
            { name: 'vendor', test: /node_modules[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});
