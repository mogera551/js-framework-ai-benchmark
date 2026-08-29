// The candidates under the CURRENT version, Svelte 5, in legacy mode.
// The other side is _svelte4/probe-4.test.ts, reading the same files.
//
// Each side writes its reading next to the candidates, so the comparison is a
// file the suite can check rather than two console outputs somebody once put
// side by side. Regenerate with:
//   npx vitest run --config vitest.probe.config.ts svelte4-boundary
//   npx vitest run --config _svelte4/vitest.config.ts probe-4
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { mount, unmount } from 'svelte';
import { SUBJECTS, CANARY } from './sv4/subjects';
import { readCandidate } from './sv4/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ default: unknown }>('./sv4/C*.svelte', { eager: true });

describe('svelte version-boundary candidates under Svelte 5', () => {
  it('reads each candidate, and shows first that it is reading Svelte 5', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`./sv4/${s.key}.svelte`];
      let instance: unknown;
      const line = await readCandidate(mod.default, s, (c, target, props) => {
        instance = mount(c as never, { target, props: props as never });
        return instance;
      });
      try { if (instance) unmount(instance as never); } catch { /* */ }
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nSVELTE 5 (legacy mode)\n' + out.join('\n'));
    writeFileSync(join(here, 'sv4/reading-5.json'), JSON.stringify(reading, null, 2) + '\n');
    // The canary first: a run that cannot tell the versions apart is not a
    // reading of this norm, whatever the twenty lines below it say.
    expect(reading.C00).toContain('"5.x');
    expect(out).toHaveLength(21);
  });
});
