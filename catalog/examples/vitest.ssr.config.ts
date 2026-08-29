// The ahead-of-time half of n-prerender-runtime-mismatch for svelte.
//
// Svelte compiles a component to different code for the server and for the
// browser, so one run cannot do both. This config has no browser condition, so
// the plugin emits the server build; the tests it runs render each example to
// HTML and write it to disk. The behavior test then reads that HTML and
// hydrates it in a browser-ish run.
//
// That is not a workaround. It is what prerendering actually is: the output
// made ahead of time comes out of a different process from the one that brings
// it to life, which is exactly why the two can disagree.
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte({ compilerOptions: { dev: true } })],
  test: {
    environment: 'node',
    include: ['**/ssr-emit.test.ts'],
    globals: false,
  },
});
