import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

// Vercel sets VERCEL=1 during builds. Anywhere else (local, Docker, VPS) we use the Node adapter.
export default defineConfig({
  output: 'server',
  security: { checkOrigin: false }, // replaced by our own host-based check in src/middleware.ts
  adapter: process.env.VERCEL ? vercel() : node({ mode: 'standalone' }),
  vite: { plugins: [tailwindcss()] },
});
