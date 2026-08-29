// The angular half of the run that measures §5.2-I's runtime route.
//
// Angular needs its own run for the same reason it needs its own suite: its
// components are classes its compiler has to see. Everything else matches
// vitest.runtime.config.ts - the same tap underneath the behavior tests' own
// silencing, the same canary the sweep must hear before it will write a result,
// and the development build, which is where Angular's diagnostics live.
//
// The version-boundary pair is compiled by the just-in-time compiler on both
// sides of its boundary, so it comes in through vitest.angular-jit-runtime.
import { defineConfig } from 'vitest/config';
import angular from '@analogjs/vite-plugin-angular';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    angular({
      jit: true,
      tsconfig: join(here, 'tsconfig.angular.json'),
      include: ['/**/*.test.ts', '/_probe/ng-*.ts', '/_sweep/**/*.ts', '/n-*/angular/**/*.ts'],
    }),
  ],
  test: {
    environment: 'happy-dom',
    setupFiles: ['./_setup-angular.ts', './_sweep/runtime-setup.ts'],
    exclude: ['**/node_modules/**', 'n-old-version-code-changes-meaning/**'],
    include: ['n-*/angular/**/behavior.test.ts', '_sweep/canary.test.ts'],
    globals: false,
  },
});
