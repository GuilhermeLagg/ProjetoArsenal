import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// O React chama sempre /api/... e o Vite repassa para o Spring Boot.
// Como o backend expõe /armas e /itens-magicos (sem o prefixo /api),
// o rewrite remove o "/api" antes de encaminhar.
//   fetch('/api/armas')  ->  http://localhost:8080/armas
export default defineConfig({
  plugins: [react()],

  server: {
    host: 'localhost',
    port: 5173,
    strictPort: true,

    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (caminho) => caminho.replace(/^\/api/, '')
      }
    }
  }
})
