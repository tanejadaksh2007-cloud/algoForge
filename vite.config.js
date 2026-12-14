import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fetchFromLeetCodeGraphQL } from './api/daily.js';

function localDailyChallengePlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/daily', async (req, res, next) => {
      if (req.method !== 'GET') return next();
      try {
        const data = await fetchFromLeetCodeGraphQL();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(data));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  };

  return {
    name: 'local-daily-challenge-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), localDailyChallengePlugin()],
  // Default to GitHub Pages subpath; override with VITE_BASE_PATH=/ for Vercel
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
