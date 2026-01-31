import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(),
  ],
  server: {
    host: '127.0.0.1',  // Bind to IPv4 loopback
    port: 5173,         // Default Vite port; change if needed
  },
})
