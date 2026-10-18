import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath, URL } from 'node:url';

// '$lib' is the alias SvelteKit defines for src/lib/, which the frozen svelte
// scaffold's build resolves through its kit plugin and this runner, loading
// the svelte plugin alone, did not until audit §225 — so a submission
// importing through it built clean and failed every core assertion.
export default defineConfig({
  plugins: [svelte({ compilerOptions: { dev: true } })],
  resolve: { conditions: ['browser'], alias: { $lib: fileURLToPath(new URL('../src/lib', import.meta.url)) } },
  test: {
    environment: 'happy-dom',
    include: ['__core__/core.test.ts'],
    globals: false,
  },
});
