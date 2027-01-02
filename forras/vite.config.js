import { defineConfig } from 'vite';
import { rmSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
// Builds into the repository root, which GitHub Pages serves as it is. Only /assets and /index.html are generated.
export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), tailwind(), { name: 'clean', apply: 'build', buildStart() { rmSync('../assets', { recursive: true, force: true }); } }],
  build: { outDir: '..', emptyOutDir: false, target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { fs: { allow: ['..'] } },
});
