import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base path so the built bundle deploys cleanly to GitHub Pages
// subpaths, Netlify, Vercel, or any static file host.
export default defineConfig({
  base: './',
  plugins: [react()],
});
