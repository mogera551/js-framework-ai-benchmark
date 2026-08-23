// Solid needs a run of its own.
//
// Both @vitejs/plugin-react and vite-plugin-solid claim .tsx and rewrite JSX to
// different runtimes, so they cannot share a transform pipeline: whichever ran
// first would compile the other framework's examples into nonsense. The norm
// directories are still shared - §5.2-I classifies a (framework, norm) pair, so
// n-*/solid sits beside n-*/react under the same norm - and check-examples.mjs
// counts them all in one place. Only the runner is split.
//
// `solid` and `development` in the conditions are what get the development
// build, which is where Solid's own diagnostics live. Without them the runtime
// route would be measured against a production build that says nothing by
// design, and the answer would look like a finding.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ dev: true, solid: { hydratable: true } })],
  resolve: { conditions: ['development', 'browser', 'solid'] },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./setup.ts'],
    include: ['n-*/solid/**/behavior.test.tsx', '_probe/solid-*.test.tsx'],
    globals: false,
  },
});
