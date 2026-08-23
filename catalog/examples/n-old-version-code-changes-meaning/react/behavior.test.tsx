// The behavior test for n-old-version-code-changes-meaning, read under the
// CURRENT version, over all N_ex examples.
//
// The norm: "code written against an earlier version of the framework runs
// without error under the current one but behaves differently."
//
// This half establishes the first two clauses — the code runs, and it reads
// what it reads here. The third clause, that the earlier version read something
// else, is only visible from the other side of the boundary, and is measured by
// _v18/under-18.test.tsx against these same files. Neither half is the
// measurement on its own.
//
// §5.2-I ships exactly N_ex violation examples per norm and certifies a route's
// sensitivity through sens_min^N_ex, which treats them as independent trials.

import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import type { JSX } from 'react';

type Mod = {
  Subject: () => JSX.Element;
  read: (host: HTMLElement) => string;
  afterUnmount?: boolean;
  under19?: string;
  stable?: string;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const violations = import.meta.glob<Mod>('./violation-*.tsx', { eager: true });
const references = import.meta.glob<Mod>('./reference-*.tsx', { eager: true });

/** Mount, read, unmount, and read again if the reading only exists afterwards. */
function readUnderThisVersion(mod: Mod) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(<mod.Subject />));
  const mounted = mod.read(host);
  act(() => root.unmount());
  const after = mod.afterUnmount ? mod.read(host) : mounted;
  host.remove();
  return after;
}

describe('n-old-version-code-changes-meaning (react, current version) — all N_ex examples', () => {
  it('ships exactly fourteen examples, the N_ex of §6.4', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`./violation-${id}.tsx`];
    const r = references[`./reference-${id}.tsx`];

    it(`${id}: the reference means the same thing here`, () => {
      expect(readUnderThisVersion(r)).toBe(r.stable);
    });

    it(`${id}: the violation runs without error and reads what it says it reads`, () => {
      expect(readUnderThisVersion(v)).toBe(v.under19);
    });
  }
});
