// The ahead-of-time half of this norm.
//
// Solid compiles a component to different code for the server and for the
// browser - JSX becomes string concatenation on one side and DOM calls on the
// other - so one run cannot do both. This runs under vitest.solid-ssr.config.ts,
// renders every example ahead of time, and writes the html where the behavior
// test can read it. That is not a workaround: the output made ahead of time
// really does come out of a different process from the one that brings it to
// life, which is why the two can disagree at all.
//
//   npx vitest run --config vitest.solid-ssr.config.ts
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { renderToString } from 'solid-js/web';
import type { JSX } from 'solid-js';

const here = dirname(fileURLToPath(import.meta.url));
const ahead = () => 'made ahead of time';

type Mod = { Stamp: (p: { readEnv: () => string }) => JSX.Element };
const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

describe('n-prerender-runtime-mismatch (solid): emit the ahead-of-time output', () => {
  it('renders every authored example and writes them out', () => {
    const out: Record<string, string> = {};
    for (const [file, mod] of [...Object.entries(violations), ...Object.entries(references)]) {
      const key = file.replace('./', '').replace('.tsx', '');
      out[key] = renderToString(() => mod.Stamp({ readEnv: ahead }));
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
