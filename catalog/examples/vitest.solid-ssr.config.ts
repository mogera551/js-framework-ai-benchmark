// The ahead-of-time half of solid's prerender work.
//
// Solid compiles a component to different code for the server and for the
// browser - JSX becomes string concatenation on one side and DOM calls on the
// other - so one run cannot do both. This run has ssr: true and no browser
// condition; it renders and writes the html out, and the browser-ish run
// hydrates what it wrote. That is not a workaround: the output made ahead of
// time really does come out of a different process from the one that brings it
// to life, which is why the two can disagree at all.
import { defineConfig } from 'vitest/config';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid({ ssr: true, dev: true, solid: { hydratable: true } })],
  resolve: { conditions: ['node', 'development', 'solid'] },
  test: {
    environment: 'node',
    include: ['**/so-ssr-emit.test.tsx', 'n-prerender-runtime-mismatch/solid/ssr-emit.test.tsx'],
    globals: false,
  },
});
