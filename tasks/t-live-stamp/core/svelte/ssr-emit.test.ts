// The ahead-of-time half of this task's core run, for svelte.
//
// Svelte compiles a component to different code for the server and for the
// browser, so one run cannot do both. This one has no browser condition: the
// plugin emits the server build, and what it renders is written out for the
// other run to bring to life.
//
//   npx vitest run --root . --config __core__/vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';
import Stamp from '../src/lib/Stamp.svelte';

const here = dirname(fileURLToPath(import.meta.url));

describe('t-live-stamp (svelte): the output made ahead of time', () => {
  it('renders the page where there is no page, and writes it out', () => {
    const html = render(Stamp as never).body;
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify({ html }, null, 2) + '\n');
    expect(typeof html).toBe('string');
  });
});
