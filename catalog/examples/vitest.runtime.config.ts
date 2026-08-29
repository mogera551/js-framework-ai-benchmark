// The run that measures §5.2-I's runtime route.
//
// Same plugins, same environment and the same development-mode diagnostics as
// the ordinary suite — the route is about what the framework says in
// development mode, so anything else here would be measuring a different build.
// What it adds is _sweep/runtime-setup.ts, which taps the console underneath
// the behavior tests' own silencing, and _sweep/canary.test.ts, which the sweep
// must still be able to hear before it will write a result.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import vue from '@vitejs/plugin-vue';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [react(), vue(), svelte({ compilerOptions: { dev: true } })],
  resolve: { conditions: ['browser'] },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts', './_sweep/runtime-setup.ts'],
    // Solid is measured by vitest.solid-runtime.config.ts instead: its plugin
    // and react's both claim .tsx, so one run cannot hold both.
    exclude: ['**/node_modules/**', 'n-*/solid/**'],
    include: ['**/behavior.test.{ts,tsx}', '_sweep/canary.test.ts'],
    globals: false,
  },
});
