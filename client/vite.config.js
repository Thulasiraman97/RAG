import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  },
  define: {
    // Expose VITE_API_URL to the app at build time
    __API_BASE__: JSON.stringify(
      mode === 'production'
        ? (process.env.VITE_API_URL || '')
        : ''
    )
  }
}));

