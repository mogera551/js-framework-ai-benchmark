// The version-boundary probe, kept out of the default run. Same environment as
// the suite; it only looks at a different file.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [react(), vue(), svelte({ compilerOptions: { dev: true } })],
  // Svelte ships separate client and server builds, and hydrate() only exists
  // in the client one. Without this the probe imported the server build and
  // every carrier read as SERVER VALUE KEPT — because nothing had hydrated.
  resolve: { conditions: ['browser'] },

  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    include: ['_probe/probe.test.tsx', '_probe/capture-flag.test.ts', '_probe/event-propagation.test.ts', '_probe/vue-two-handlers.test.ts', '_probe/render-error-runtime.test.tsx', '_probe/vue-hydration.test.ts', '_probe/vue-version.test.ts', '_probe/vue-warn-canary.test.ts', '_probe/vue-render-error-runtime.test.ts', '_probe/svelte-hydration.test.ts', '_probe/svelte4-boundary.test.ts'],
    globals: false,
  },
});
