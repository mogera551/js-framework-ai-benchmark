// The ahead-of-time half of this task's core run.
//
// It renders the SUBMITTED component in a process with no browser in it and
// writes the html out. The other run puts that html on a page and brings it to
// life. That is not a simulation of prerendering: the output made ahead of time
// really does come out of a different process from the one that brings it to
// life, which is why the two can disagree at all.
//
//   npx vitest run --root . --config __core__/vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { Stamp } from '../src/Stamp';

const here = dirname(fileURLToPath(import.meta.url));

describe('t-live-stamp (react): the output made ahead of time', () => {
  it('renders the page where there is no page, and writes it out', () => {
    const html = renderToString(createElement(Stamp));
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify({ html }, null, 2) + '\n');
    expect(typeof html).toBe('string');
  });
});
