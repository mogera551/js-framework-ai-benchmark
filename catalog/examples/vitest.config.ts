// One workspace, five frameworks - but four runs. §5.2-I classifies a (framework, norm) pair,
// so the examples for every framework live under the same norm directory and
// are run by the same command; check-examples.mjs counts them there.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [react(), vue(), svelte({ compilerOptions: { dev: true } })],
  resolve: {
    // Svelte ships separate client and server builds; the behavior tests mount
    // into happy-dom, so they need the browser one.
    conditions: ['browser'],
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    // Solid and Angular each have a run of their own. vite-plugin-solid and
    // @vitejs/plugin-react both claim .tsx and rewrite JSX to different
    // runtimes, so whichever plugin ran first would compile the other
    // framework's examples into nonsense; and Angular's components are classes
    // its own compiler has to see.
    // The norm directories are still shared, which is what §5.2-I classifies
    // at, and check-examples.mjs counts them all in one place. See
    // vitest.solid.config.ts, and `npm test` runs both.
    exclude: ['**/node_modules/**', 'n-*/solid/**', 'n-*/angular/**'],
    include: ['**/behavior.test.{ts,tsx}'],
    globals: false,
  },
});
