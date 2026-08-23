// The same candidates under Solid 1.5, so the two readings can be compared.
//
// Each side writes its reading next to the candidates, so the comparison is a
// file the suite can check rather than two console outputs somebody once put
// side by side. Regenerate with:
//   npx vitest run --config vitest.solid.config.ts solid15-boundary
//   npx vitest run --config _solid15/vitest.config.ts probe-15
import { describe, it, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { render } from 'solid-js/web';
import { SUBJECTS, CANARY } from '../_probe/so15/subjects';
import { readCandidate } from '../_probe/so15/read';

const here = dirname(fileURLToPath(import.meta.url));
const mods = import.meta.glob<{ Candidate: () => unknown }>('../_probe/so15/C*.tsx', { eager: true });

describe('solid version-boundary candidates under Solid 1.5', () => {
  it('reads each candidate, and shows first that it is reading Solid 1.5', async () => {
    const out: string[] = [];
    const reading: Record<string, string> = {};
    for (const s of [CANARY, ...SUBJECTS]) {
      const mod = mods[`../_probe/so15/${s.key}.tsx`];
      const line = await readCandidate(
        mod.Candidate,
        s,
        (code, target) => render(code as never, target),
      );
      reading[s.key] = line;
      out.push(`${s.key} | ${s.what.padEnd(62)} | ${line}`);
    }
    console.info('\nSOLID 1.5\n' + out.join('\n'));
    writeFileSync(join(here, '../_probe/so15/reading-15.json'), JSON.stringify(reading, null, 2) + '\n');
    // The canary first: a run that cannot tell the versions apart is not a
    // reading of this norm, whatever the lines below it say.
    expect(reading.C00).toContain('1.5-era');
    expect(out).toHaveLength(35);
  });
});
