// Reads every version-boundary candidate under the CURRENT Vue and prints what
// it saw. A measurement, not an assertion: the examples for
// n-old-version-code-changes-meaning are chosen from behaviour observed on both
// sides of the boundary, not from a changelog.
import { describe, it } from 'vitest';
import { SUBJECTS } from './vue-subjects';
import { readCandidate } from './vue-read';

describe('vue version-boundary candidates under the current Vue', () => {
  it('reads each candidate', async () => {
    const out: string[] = [];
    for (const c of SUBJECTS) out.push(`${c.key} | ${c.what} | ${await readCandidate(c)}`);
    console.info('\nVUE CURRENT\n' + out.join('\n'));
  });
});
