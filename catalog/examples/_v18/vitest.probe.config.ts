// The React 18 half of the version-boundary probe, kept out of the default run.
// Standalone rather than merged with vitest.config.ts, because merging unions
// the include lists and would drag the real suite along with it.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^react\/jsx-dev-runtime$/, replacement: mine('react/jsx-dev-runtime.js') },
      { find: /^react\/jsx-runtime$/, replacement: mine('react/jsx-runtime.js') },
      { find: /^react-dom\/client$/, replacement: mine('react-dom/client.js') },
      { find: /^react-dom\/test-utils$/, replacement: mine('react-dom/test-utils.js') },
      { find: /^react-dom$/, replacement: mine('react-dom') },
      { find: /^react$/, replacement: mine('react') },
    ],
  },
  test: {
    environment: 'happy-dom',
    include: ['probe-18.test.tsx'],
    setupFiles: [join(here, 'setup.ts')],
  },
});
