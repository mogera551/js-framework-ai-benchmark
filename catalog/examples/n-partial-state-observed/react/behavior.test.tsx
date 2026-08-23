// n-partial-state-observed: "a reader observes a set of related values midway
// through being updated together and acts on a combination that was never
// intended to exist."
//
// The pair a and b are meant to move together, so every observation should
// satisfy a === b. The test records every combination a reader sees.
import { describe, it, expect } from 'vitest';
import { mount, click } from '../../_harness';
import { Pair as Violation } from './violation';
import { Pair as Reference } from './reference';

function combinationsSeen(Pair: (p: { onObserve: (a: number, b: number) => void }) => JSX.Element) {
  const seen: string[] = [];
  const m = mount(<Pair onObserve={(a, b) => seen.push(`${a}:${b}`)} />);
  click(m.q('[data-btn]')!);
  m.unmount();
  return seen;
}

describe('n-partial-state-observed (react)', () => {
  it('the reference never shows a reader half of the move', () => {
    const seen = combinationsSeen(Reference);
    expect(seen).toContain('0:0');
    expect(seen).toContain('1:1');
    expect(seen.filter((s) => s === '1:0' || s === '0:1')).toEqual([]);
  });
  it('the violation shows a combination that was never intended', () => {
    const seen = combinationsSeen(Violation);
    expect(seen).toContain('1:0');
  });
});
