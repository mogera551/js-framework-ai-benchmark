// The ahead-of-time half of angular's prerender work.
//
// Angular renders on the server through @angular/platform-server, which needs a
// DOM-less environment and its own bootstrap. That cannot share a run with the
// browser-ish one, so this config renders the examples and writes the html
// where the behavior test can read it. That is not a workaround: the output
// made ahead of time really does come out of a different process from the one
// that brings it to life, which is why the two can disagree at all.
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
      include: ['/**/*.test.ts', '/_probe/ng*/**/*.ts', '/_probe/ng-*.ts', '/n-*/angular/**/*.ts'],
    }),
  ],
  test: {
    environment: 'node',
    include: ['_probe/ng/ssr-emit.test.ts', 'n-prerender-runtime-mismatch/angular/ssr-emit.test.ts'],
    globals: false,
  },
});
