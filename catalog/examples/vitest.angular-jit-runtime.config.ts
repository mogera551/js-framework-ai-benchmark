// The runtime-route run for angular's version-boundary pair, which is compiled
// by the just-in-time compiler on both sides of its boundary. Same tap and same
// canary as the rest of the sweep.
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
    setupFiles: ['./_setup-angular.ts', './_sweep/runtime-setup.ts'],
    include: ['n-old-version-code-changes-meaning/angular/behavior.test.ts', '_sweep/canary.test.ts'],
    globals: false,
  },
});
