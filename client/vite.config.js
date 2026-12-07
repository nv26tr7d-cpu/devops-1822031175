import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api và /uploads sang backend để tránh lỗi CORS khi chạy local
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
