// The same candidates under Vue 3.3, so the two readings can be compared.
import { describe, it } from 'vitest';
import { SUBJECTS } from '../_probe/vue-subjects';
import { readCandidate } from '../_probe/vue-read';

describe('vue version-boundary candidates under Vue 3.3', () => {
  it('reads each candidate', async () => {
    const out: string[] = [];
    for (const c of SUBJECTS) out.push(`${c.key} | ${c.what} | ${await readCandidate(c)}`);
    console.info('\nVUE 3.3\n' + out.join('\n'));
  });
});
