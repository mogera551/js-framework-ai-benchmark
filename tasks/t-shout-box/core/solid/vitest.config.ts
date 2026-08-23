import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ dev: true })],
  resolve: { conditions: ['development', 'browser', 'solid'] },
  test: {
    environment: 'happy-dom',
    include: ['__core__/core.test.ts'],
    globals: false,
  },
});
