import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Hash navigation + relative assets work under any GitHub Pages repository name.
  base: './',
});
