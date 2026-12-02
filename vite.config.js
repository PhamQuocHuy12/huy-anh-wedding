import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export default defineConfig(({ command }) => {
  const manifest = JSON.parse(readFileSync(new URL('./src/data/asset-manifest.json', import.meta.url), 'utf8'));
  const versions = command === 'build' ? Object.fromEntries(Object.entries(manifest).map(([key, path]) => [
    key,
    createHash('sha256').update(readFileSync(new URL(`./public/${path}`, import.meta.url))).digest('hex').slice(0, 12),
  ])) : {};

  return {
    plugins: [react()],
    // Replacing a public file keeps its editable name and refreshes browser caches.
    define: { __ASSET_VERSIONS__: JSON.stringify(versions) },
    // Hash navigation + relative assets work under any GitHub Pages repository name.
    base: './',
  };
});
