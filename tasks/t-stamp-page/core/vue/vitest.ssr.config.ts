// The ahead-of-time run: no browser anywhere in it.
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'node',
    include: ['__core__/ssr-emit.test.ts'],
    globals: false,
  },
});
