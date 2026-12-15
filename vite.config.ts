import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Every build is one self-contained HTML file (art, fonts and code inlined),
// so each agile-loops snapshot in versions/vN/ runs on its own.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { assetsInlineLimit: 100_000_000, cssCodeSplit: false, target: 'es2020', reportCompressedSize: false },
  server: { host: true },
});
