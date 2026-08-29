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
    environment: 'happy-dom',
    include: ['__core__/core.test.ts'],
    setupFiles: ['./__core__/setup.ts'],
    globals: false,
  },
});
