// The live run. hydratable: true is what makes the browser build expect the
// markers the ahead-of-time run wrote; without it hydrate() has nothing to
// adopt and builds the page again, at which point nothing is being tested.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ dev: true, solid: { hydratable: true } })],
  resolve: { conditions: ['development', 'browser', 'solid'] },
  test: {
    environment: 'happy-dom',
    include: ['__core__/core.test.ts'],
    globals: false,
  },
});
