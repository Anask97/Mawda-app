// Single-page preview build: the whole app, server logic included, runs in the browser.
//   npm run build:preview  →  dist-preview/
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const local = (f) => path.join(here, 'src/local', f);
const ALIASES = {
  'node:sqlite': local('sqlite.js'),
  'node:crypto': local('crypto.js'),
  'node:fs': local('stubs.js'),
  'node:path': local('stubs.js'),
  'node:url': local('stubs.js'),
};

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'mawadda-preview',
      enforce: 'pre',
      async resolveId(source, importer) {
        if (ALIASES[source]) return ALIASES[source];
        if (importer && /src[\\/](screens|components)?[\\/]?/.test(importer) && /(^|\/)api\.js$/.test(source)) {
          const r = await this.resolve(source, importer, { skipSelf: true });
          if (r && r.id === path.join(here, 'src/api.js')) return local('api.js');
        }
        return null;
      },
    },
  ],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { outDir: 'dist-preview', sourcemap: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 4000 },
});
