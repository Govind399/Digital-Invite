import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  base: mode === 'development' ? '/' : (process.env.VITE_BASE_PATH || '/Digital-Invite/'),
  plugins: [react()],
  ...(mode === 'development' ? {
    server: {
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:8788',
          changeOrigin: true,
        },
      },
    },
  } : {}),
}))