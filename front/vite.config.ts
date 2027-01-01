import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // O navegador fala só com o Vite, que repassa /api. Assim não é preciso liberar CORS.
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:3050' },
  },
  test: { environment: 'jsdom', setupFiles: './src/setupTests.ts' },
});
