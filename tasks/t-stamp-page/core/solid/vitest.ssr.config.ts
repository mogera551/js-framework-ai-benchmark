// The ahead-of-time run: ssr: true and no browser condition, so the plugin
// emits the server build.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ ssr: true, dev: true, solid: { hydratable: true } })],
  resolve: { conditions: ['node', 'development', 'solid'] },
  test: {
    environment: 'node',
    include: ['__core__/ssr-emit.test.tsx'],
    globals: false,
  },
});
