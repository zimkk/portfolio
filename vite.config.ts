import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { readBlogIndex } from './scripts/blog-index.mjs'

// `virtual:blog-index`: metadata for every post, read from data/blog at build time.
// Post bodies are separate chunks (see src/data/blogs/index.ts).
function blogIndex(): Plugin {
  const id = 'virtual:blog-index';
  const resolved = `\0${id}`;
  const dir = path.resolve(__dirname, 'data/blog');
  return {
    name: 'blog-index',
    resolveId: (source) => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      return `export default ${JSON.stringify(readBlogIndex(dir))};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(dir)) return;
      const mod = server.moduleGraph.getModuleById(resolved);
      if (mod) server.moduleGraph.invalidateModule(mod);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), blogIndex()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
        },
      },
    },
  },
})
