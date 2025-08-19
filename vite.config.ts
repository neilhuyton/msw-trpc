// vite.config.ts
/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.ts'],
    env: {
      VITE_TRPC_URL: 'http://localhost:8888/.netlify/functions/trpc',
    },
    globals: true,
    testTimeout: 15000,
    deps: {
      optimizer: {
        web: {
          include: ['@testing-library/react', '@testing-library/jest-dom', '@tanstack/history'],
        },
      },
    },
  },
  define: {
    'import.meta.env.VITE_TRPC_URL': JSON.stringify(process.env.VITE_TRPC_URL),
  },
});