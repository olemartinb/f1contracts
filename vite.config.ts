import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The site search is its own small script, loaded on every page (scripts/prerender.mjs adds the tag).
  build: { rollupOptions: { input: isSsrBuild ? undefined : { index: 'index.html', search: 'src/search/client.ts' } } },
}));
