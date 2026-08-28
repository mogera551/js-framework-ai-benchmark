// No framework plugin: a Comprehension task's acceptance set reads an answer
// object and never mounts anything, so nothing here needs compiling beyond
// TypeScript. The same file serves all five scaffolds.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['__core__/core.test.ts'],
    globals: false,
  },
});
