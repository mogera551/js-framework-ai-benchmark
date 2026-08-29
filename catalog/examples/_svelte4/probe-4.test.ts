// The same candidates under Svelte 4, so the two readings can be compared.
//
// Svelte 4 mounts with `new Component({ target, props })`; Svelte 5 mounts with
// mount(). That one step is the only thing this file supplies — the rest of the
// reading is the shared protocol, so a difference in the output is a difference
// in the framework rather than in how it was read.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SUBJECTS, CANARY } from '../_probe/sv4/subjects';
import { readCandidate } from '../_probe/sv4/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ default: new (o: unknown) => { $destroy: () => void } }>(
  '../_probe/sv4/C*.svelte',
  { eager: true },
);

describe('svelte version-boundary candidates under Svelte 4', () => {
  it('reads each candidate, and shows first that it is reading Svelte 4', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`../_probe/sv4/${s.key}.svelte`];
      let instance: { $destroy: () => void } | undefined;
      const line = await readCandidate(mod.default, s, (c, target, props) => {
        instance = new (c as new (o: unknown) => { $destroy: () => void })({ target, props });
        return instance;
      });
      try { instance?.$destroy(); } catch { /* */ }
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nSVELTE 4\n' + out.join('\n'));
    writeFileSync(join(here, '../_probe/sv4/reading-4.json'), JSON.stringify(reading, null, 2) + '\n');
    // The canary first: a run that cannot tell the versions apart is not a
    // reading of this norm, whatever the twenty lines below it say.
    expect(reading.C00).toContain('"4.x');
    expect(out).toHaveLength(21);
  });
});
