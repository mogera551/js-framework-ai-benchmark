// The ahead-of-time run: no browser anywhere in it.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: {
    tsconfigRaw: {
      compilerOptions: {
        experimentalDecorators: true,
        useDefineForClassFields: false,
        target: 'es2022',
      },
    },
  },
  test: {
    environment: 'node',
    include: ['__core__/ssr-emit.test.ts'],
    globals: false,
  },
});
