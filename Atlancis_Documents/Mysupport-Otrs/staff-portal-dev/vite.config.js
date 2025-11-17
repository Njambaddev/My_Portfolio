import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // --- Core aliases ---
      '@': path.resolve(__dirname, 'src'),                // "@/x" → "src/x"
      '@components': path.resolve(__dirname, 'src/components'),
      '@pages': path.resolve(__dirname, 'src/pages'),
      '@lib': path.resolve(__dirname, 'src/lib'),

      // (optional) if you use shadcn/ui or similar folder:
      '@ui': path.resolve(__dirname, 'src/components/ui'),
    },
  },
  server: {
    host: true, // bind 0.0.0.0 inside Docker
    port: 5174,

    // Allow browser access from your real hostname:
    allowedHosts: ['staff.servernah.com'],

    // Helps avoid "hmr overlay" issues during Docker/Vite dev
    strictPort: true,
    watch: { usePolling: true },

    // Proxies - Updated to include OTRS
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
      // Mysupport /Znuny proxy
      '/otrs': {
        target: 'https://mysupportdev.atlancis.com',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Proxying OTRS request:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log('OTRS response:', proxyRes.statusCode, req.url);
          });
          proxy.on('error', (err, req, res) => {
            console.error('Proxy error:', err);
          });
        },
      },
    },

    cors: true,
  },
  preview: {
    allowedHosts: ['staff.servernah.com'],
    port: 4173,
  },
})