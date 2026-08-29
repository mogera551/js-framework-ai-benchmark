// The ahead-of-time half of this norm.
//
// Svelte compiles a component to different code for the server and for the
// browser, so one run cannot do both. This runs under vitest.ssr.config.ts,
// which has no browser condition, renders every example ahead of time, and
// writes the html where the behavior test can read it. That is not a
// workaround: the output made ahead of time really does come out of a different
// process from the one that brings it to life, which is why the two can
// disagree at all.
//
//   npx vitest run --config vitest.ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { render } from 'svelte/server';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

const violations = import.meta.glob('./violation-*.svelte', { eager: true }) as Record<string, { default: unknown }>;
const references = import.meta.glob('./reference-*.svelte', { eager: true }) as Record<string, { default: unknown }>;

describe('n-prerender-runtime-mismatch (svelte): emit the ahead-of-time output', () => {
  it('renders every authored example and writes them out', () => {
    const out: Record<string, string> = {};
    for (const [file, mod] of [...Object.entries(violations), ...Object.entries(references)]) {
      const key = file.replace('./', '').replace('.svelte', '');
      out[key] = render(mod.default as never, { props: { readEnv: ahead } as never }).body;
    }
    writeFileSync(join(here, 'ssr-output.json'), JSON.stringify(out, null, 2) + '\n');
    // §5.2-I: the count is whatever is AUTHORED - the conformance sample plus
    // the surplus its repair route promotes from - and not 2 x N_ex. A literal
    // here would make the surplus unemittable, and the behavior test would then
    // read a page that was never prerendered.
    expect(Object.keys(out)).toHaveLength(
      Object.keys(violations).length + Object.keys(references).length);
  });
});
