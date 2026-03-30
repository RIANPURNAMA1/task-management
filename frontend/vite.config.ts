import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Di Docker dev: backend = http://backend:5000
// Di local dev:  backend = http://localhost:5000
const BACKEND_URL = process.env.VITE_API_URL || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: '0.0.0.0',   // wajib untuk Docker
    proxy: {
      '/api': {
        target: BACKEND_URL,
        changeOrigin: true,
      },
      '/socket.io': {
        target: BACKEND_URL,
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
