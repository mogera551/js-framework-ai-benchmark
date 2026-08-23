// The version-boundary probe, kept out of the default run. Same environment as
// the suite; it only looks at a different file.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    include: ['_probe/probe.test.tsx', '_probe/render-error-runtime.test.tsx'],
    globals: false,
  },
});
