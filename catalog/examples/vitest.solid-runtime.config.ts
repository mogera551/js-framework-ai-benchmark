// The solid half of the run that measures §5.2-I's runtime route.
//
// Solid needs its own run for the same reason it needs its own suite: the react
// plugin and the solid plugin both claim .tsx and rewrite JSX to different
// runtimes. Everything else matches vitest.runtime.config.ts - the same tap
// underneath the behavior tests' own silencing, the same canary the sweep must
// hear before it will write a result, and the development build, which is where
// Solid's own diagnostics live.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ dev: true, solid: { hydratable: true } })],
  resolve: { conditions: ['development', 'browser', 'solid'] },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts', './_sweep/runtime-setup.ts'],
    include: ['n-*/solid/**/behavior.test.tsx', '_sweep/canary.test.ts'],
    globals: false,
  },
});
