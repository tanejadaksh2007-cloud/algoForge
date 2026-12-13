import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Default to GitHub Pages subpath; override with VITE_BASE_PATH=/ for Vercel/Netlify
  base: process.env.VITE_BASE_PATH || '/algoForge/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'redux-vendor': ['@reduxjs/toolkit', 'react-redux'],
          'firebase-vendor': ['firebase/app', 'firebase/auth'],
        },
      },
    },
  },
});
