// The Angular 18 half of n-old-version-code-changes-meaning.
//
// The aliases matter for the same reason the Vue 3.3, Svelte 4 and Solid 1.5
// projects' do: the candidate files live outside this root, so without them
// their @angular/core import resolves to the parent workspace's 20.3.
//
// No Angular vite plugin. @analogjs/vite-plugin-angular for Angular 20 reaches
// into @angular/build private API that 18 does not have, and the plugin
// versions that pair with 18 want a project laid out the way `ng new` lays one
// out. So both sides of this boundary are compiled by Angular's just-in-time
// compiler through plain esbuild instead, which handles decorators but not
// input() - which is why none of the candidates use component inputs.
import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  esbuild: {
    tsconfigRaw: {
      compilerOptions: {
        experimentalDecorators: true,
        useDefineForClassFields: false,
        target: 'es2022',
      },
    },
  },
  resolve: {
    alias: [
      { find: /^@angular\/core\/rxjs-interop$/, replacement: join(mine('@angular/core'), 'fesm2022/rxjs-interop.mjs') },
      { find: /^@angular\/core\/testing$/, replacement: join(mine('@angular/core'), 'fesm2022/testing.mjs') },
      { find: /^@angular\/core$/, replacement: join(mine('@angular/core'), 'fesm2022/core.mjs') },
      { find: /^@angular\/compiler$/, replacement: join(mine('@angular/compiler'), 'fesm2022/compiler.mjs') },
      { find: /^@angular\/common$/, replacement: join(mine('@angular/common'), 'fesm2022/common.mjs') },
      { find: /^@angular\/platform-browser\/testing$/, replacement: join(mine('@angular/platform-browser'), 'fesm2022/testing.mjs') },
      { find: /^@angular\/platform-browser$/, replacement: join(mine('@angular/platform-browser'), 'fesm2022/platform-browser.mjs') },
    ],
  },
  server: { fs: { allow: [join(here, '..')] } },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup-18.ts'],
    include: ['probe-18.test.ts', 'under-18.test.ts'],
    globals: false,
  },
});
