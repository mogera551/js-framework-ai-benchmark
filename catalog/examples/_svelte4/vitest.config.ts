// The Svelte 4 half of n-old-version-code-changes-meaning.
//
// The aliases matter for the same reason the Vue 3.3 project's do: the files
// under test live outside this root, so without them their `svelte` import
// resolves to the parent workspace's 5.56. And 4-to-5 moved the COMPILER as
// much as the runtime — `$:` gained its dependencies at runtime rather than at
// build time — so @sveltejs/vite-plugin-svelte has to be the 3.x one that finds
// the Svelte 4 compiler here, not the 6.x one next door.
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  plugins: [svelte({ compilerOptions: { dev: true } })],
  resolve: {
    conditions: ['browser'],
    alias: [
      { find: /^svelte\/internal$/, replacement: join(mine('svelte'), 'src/runtime/internal/index.js') },
      { find: /^svelte\/store$/, replacement: join(mine('svelte'), 'src/runtime/store/index.js') },
      { find: /^svelte\/animate$/, replacement: join(mine('svelte'), 'src/runtime/animate/index.js') },
      { find: /^svelte\/transition$/, replacement: join(mine('svelte'), 'src/runtime/transition/index.js') },
      { find: /^svelte$/, replacement: join(mine('svelte'), 'src/runtime/index.js') },
    ],
  },
  server: { fs: { allow: [join(here, '..')] } },
  test: {
    environment: 'happy-dom',
    include: ['probe-4.test.ts', 'under-4.test.ts'],
  },
});
