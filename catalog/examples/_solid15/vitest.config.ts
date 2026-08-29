// The Solid 1.5 half of n-old-version-code-changes-meaning.
//
// The aliases matter for the same reason the Vue 3.3 and Svelte 4 projects' do:
// the files under test live outside this root, so without them their `solid-js`
// import resolves to the parent workspace's 1.9. And 1.5's own compiler has to
// be the one that runs, so vite-plugin-solid is installed here rather than
// borrowed from next door.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  plugins: [solid({ dev: true })],
  resolve: {
    conditions: ['development', 'browser', 'solid'],
    alias: [
      { find: /^solid-js\/web$/, replacement: join(mine('solid-js'), 'web/dist/dev.js') },
      { find: /^solid-js\/store$/, replacement: join(mine('solid-js'), 'store/dist/dev.js') },
      { find: /^solid-js$/, replacement: join(mine('solid-js'), 'dist/dev.js') },
    ],
  },
  server: { fs: { allow: [join(here, '..')] } },
  test: {
    environment: 'happy-dom',
    // solid-js has to be processed by Vite rather than left to Node, or the
    // aliases above never see its own internal imports and the store ends up
    // being 1.5 while the runtime under it is 1.9. That mixture threw
    // `DEV.hashValue is not a function`, which reads like a framework
    // difference and is a resolution accident.
    server: { deps: { inline: [/solid-js/] } },
    include: ['probe-15.test.tsx', 'under-15.test.tsx'],
    globals: false,
  },
});
