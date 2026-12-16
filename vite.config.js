import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the site from /EchoSnake/
export default defineConfig({
  base: '/EchoSnake/',
  plugins: [react()],
  build: { outDir: 'build' }
});
