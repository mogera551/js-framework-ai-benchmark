// The Vue 3.3 half of n-old-version-code-changes-meaning.
//
// The aliases matter for the same reason the React 18 project's do, and one
// more besides: the files under test live outside this root, so without them
// their `vue` import resolves to the parent workspace's 3.5. And part of what
// changed between the two versions is a COMPILER feature, so @vitejs/plugin-vue
// has to find the 3.3 compiler here rather than the 3.5 one next door.
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mine = (p: string) => join(here, 'node_modules', p);

export default defineConfig({
  root: here,
  plugins: [vue()],
  resolve: {
    alias: [
      { find: /^vue\/server-renderer$/, replacement: mine('@vue/server-renderer') },
      { find: /^vue\/compiler-sfc$/, replacement: mine('@vue/compiler-sfc') },
      { find: /^vue$/, replacement: mine('vue') },
    ],
  },
  test: {
    environment: 'happy-dom',
    include: ['under-33.test.ts', 'probe-33.test.ts'],
  },
});
