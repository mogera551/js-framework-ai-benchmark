// The ahead-of-time run: no browser condition, so the plugin emits the server
// build.
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte({ compilerOptions: { dev: true } })],
  test: {
    environment: 'node',
    include: ['__core__/ssr-emit.test.ts'],
    globals: false,
  },
});
