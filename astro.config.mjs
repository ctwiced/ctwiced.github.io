import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH || '/',
  integrations: [{
    name: 'separate-development-build-caches',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        // Build verification must not invalidate a running preview's imports.
        updateConfig({ vite: { cacheDir: command === 'build' ? 'node_modules/.vite-build' : 'node_modules/.vite-dev' } });
      },
    },
  }],
});
