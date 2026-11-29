import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Use root routes for the integrated storefront and control panel.
  base: '/',
  server: { port: 5173, strictPort: true },
  plugins: [react(), tailwindcss()],
});
