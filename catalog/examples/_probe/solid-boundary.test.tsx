// The candidates under the CURRENT version, Solid 1.9.
// The other side is _solid15/probe-15.test.tsx, reading the same files.
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { render } from 'solid-js/web';
import { SUBJECTS, CANARY } from './so15/subjects';
import { readCandidate } from './so15/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ Candidate: () => unknown }>('./so15/C*.tsx', { eager: true });

describe('solid version-boundary candidates under Solid 1.9', () => {
  it('reads each candidate, and shows first that it is reading Solid 1.9', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`./so15/${s.key}.tsx`];
      const line = await readCandidate(
        mod.Candidate,
        s,
        (code, target) => render(code as never, target),
      );
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nSOLID 1.9\n' + out.join('\n'));
    writeFileSync(join(here, 'so15/reading-19.json'), JSON.stringify(reading, null, 2) + '\n');
    expect(reading.C00).toContain('1.9-era');
    expect(out).toHaveLength(35);
  });
});
