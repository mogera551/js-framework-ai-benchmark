// The ahead-of-time half of this task's core run, for solid.
//
// Solid compiles a component to different code for the server and for the
// browser — JSX becomes string concatenation on one side and DOM calls on the
// other — so one run cannot do both. This one has ssr: true and no browser
// condition.
//
//   npx vitest run --root . --config __core__/vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderToString } from 'solid-js/web';
import { Stamp } from '../src/Stamp';

const here = dirname(fileURLToPath(import.meta.url));

describe('t-live-stamp (solid): the output made ahead of time', () => {
  it('renders the page where there is no page, and writes it out', () => {
    const html = renderToString(() => Stamp() as never);
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify({ html }, null, 2) + '\n');
    expect(typeof html).toBe('string');
  });
});
