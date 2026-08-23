// The earlier-version half of n-old-version-code-changes-meaning, over all
// N_ex examples. Same files, React 18.
//
// What this side establishes is the clause the other side cannot see: that each
// violation read something else under the earlier version, and that each
// reference read the same thing under both. Together the two runs are the
// measurement; apart, each is only half of one.

import { describe, it, expect } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';

type Mod = {
  Subject: () => JSX.Element;
  read: (host: HTMLElement) => string;
  afterUnmount?: boolean;
  under19?: string;
  stable?: string;
};

const ids = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'];

const base = '../n-old-version-code-changes-meaning/react';
const violations = import.meta.glob<Mod>(
  '../n-old-version-code-changes-meaning/react/violation-*.tsx', { eager: true },
);
const references = import.meta.glob<Mod>(
  '../n-old-version-code-changes-meaning/react/reference-*.tsx', { eager: true },
);

function readUnder18(mod: Mod) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => { root.render(<mod.Subject />); });
  const mounted = mod.read(host);
  act(() => root.unmount());
  const after = mod.afterUnmount ? mod.read(host) : mounted;
  host.remove();
  return after;
}

describe('n-old-version-code-changes-meaning (react 18) — all N_ex examples', () => {
  it('sees the same fourteen files from here', () => {
    expect(Object.keys(violations)).toHaveLength(14);
    expect(Object.keys(references)).toHaveLength(14);
  });

  for (const id of ids) {
    const v = violations[`${base}/violation-${id}.tsx`];
    const r = references[`${base}/reference-${id}.tsx`];

    it(`${id}: the reference means the same thing under the earlier version`, () => {
      expect(readUnder18(r)).toBe(r.stable);
    });

    it(`${id}: the violation meant something else here`, () => {
      expect(readUnder18(v)).not.toBe(v.under19);
    });
  }
});
