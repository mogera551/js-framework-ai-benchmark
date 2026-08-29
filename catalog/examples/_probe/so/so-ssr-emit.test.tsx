// Renders each carrier ahead of time and writes the html where the hydration
// probe can read it. Runs under vitest.solid-ssr.config.ts.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderToString } from 'solid-js/web';
import { Text, Title, Klass, Style, ServerOnly } from './carriers';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

describe('solid prerender probe: emit', () => {
  it('writes the ahead-of-time html for each carrier', () => {
    const out: Record<string, string> = {
      text: renderToString(() => Text({ readEnv: ahead })),
      title: renderToString(() => Title({ readEnv: ahead })),
      class: renderToString(() => Klass({ readEnv: ahead })),
      style: renderToString(() => Style({ readEnv: ahead })),
      serverOnly: renderToString(() => ServerOnly({ readEnv: ahead })),
    };
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify(out, null, 2) + '\n');
    expect(Object.keys(out)).toHaveLength(5);
  });
});
