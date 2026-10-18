import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

// '@' is the alias the frozen vue scaffold's own vite.config.ts defines for
// src/, and create-vue's templates import through it. A submission that does
// builds clean; until audit §225 this runner could not resolve it, so the same
// submission failed every core assertion — a guess react, solid and angular,
// whose scaffolds define no alias, never had to make.
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  test: {
    environment: 'happy-dom',
    include: ['__core__/core.test.ts'],
    globals: false,
  },
});
