// The version-boundary probe, kept out of the default run. Same environment as
// the suite; it only looks at a different file.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [react(), vue()],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    include: ['_probe/probe.test.tsx', '_probe/render-error-runtime.test.tsx', '_probe/vue-hydration.test.ts', '_probe/vue-version.test.ts', '_probe/vue-warn-canary.test.ts', '_probe/vue-render-error-runtime.test.ts'],
    globals: false,
  },
});
