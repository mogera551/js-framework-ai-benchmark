// The ahead-of-time half of this task's core run, for vue.
//
// It renders the SUBMITTED component in a process with no browser in it and
// writes the html out. The other run puts that html on a page and brings it to
// life over the top.
//
//   npx vitest run --root . --config __core__/vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import Stamp from '../src/Stamp.vue';

const here = dirname(fileURLToPath(import.meta.url));

describe('t-stamp-page (vue): the output made ahead of time', () => {
  it('renders the page where there is no page, and writes it out', async () => {
    const html = await renderToString(createSSRApp(Stamp));
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify({ html }, null, 2) + '\n');
    expect(typeof html).toBe('string');
  });
});
