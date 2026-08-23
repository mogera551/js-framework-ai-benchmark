// One workspace, three frameworks. §5.2-I classifies a (framework, norm) pair,
// so the examples for every framework live under the same norm directory and
// are run by the same command; check-examples.mjs counts them there.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [react(), vue(), svelte({ compilerOptions: { dev: true } })],
  resolve: {
    // Svelte ships separate client and server builds; the behavior tests mount
    // into happy-dom, so they need the browser one.
    conditions: ['browser'],
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    include: ['**/behavior.test.{ts,tsx}'],
    globals: false,
  },
});
