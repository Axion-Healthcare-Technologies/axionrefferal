import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import tailwind from '@tailwindcss/vite';
export default defineConfig({ output: 'server', adapter: vercel(),
  security: { checkOrigin: false }, // replaced by the check in src/middleware.ts
  vite: { plugins: [tailwind()] } });
