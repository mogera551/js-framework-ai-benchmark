// The shipped tests run against the repository's own modules, so nothing here
// needs a framework plugin. The same file serves all five scaffolds.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/lib/lib.test.ts'],
    globals: false,
  },
});
