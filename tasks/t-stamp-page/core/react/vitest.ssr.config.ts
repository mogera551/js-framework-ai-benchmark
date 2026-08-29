// The ahead-of-time run: no browser anywhere in it.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['__core__/ssr-emit.test.ts'],
    globals: false,
  },
});
