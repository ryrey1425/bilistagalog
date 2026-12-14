import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('dexie')) return 'vendor-dexie';
            if (id.includes('lucide-react')) return 'vendor-icons';
            return 'vendor-react';
          }
          if (id.includes('/src/data/dictionary/') || id.includes('\\src\\data\\dictionary\\')) {
            return 'data-dictionary';
          }
          if (id.includes('/src/data/modules/') || id.includes('\\src\\data\\modules\\') || id.includes('/src/data/exams/') || id.includes('\\src\\data\\exams\\')) {
            return 'data-curriculum';
          }
        },
      },
    },
  },
});
