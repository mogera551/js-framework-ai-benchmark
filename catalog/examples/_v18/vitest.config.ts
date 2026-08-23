import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  plugins: [react()],
  // The violation and reference files live outside this root, so without these
  // aliases their react/jsx-runtime import resolves to the parent workspace's
  // React 19 while react-dom here is 18, and the two versions do not agree on
  // what an element is. The point of this project is to run those same files
  // against 18, so React must come from here.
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
    include: ['under-18.test.tsx'],
    setupFiles: [join(here, 'setup.ts')],
  },
});
