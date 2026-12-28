import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  plugins: mode === 'portable' ? [react(), viteSingleFile()] : [react()],
  base: './',
  build: {
    outDir: mode === 'portable' ? 'portable' : mode === 'pages' ? 'docs' : 'dist',
    emptyOutDir: true,
  },
}));
