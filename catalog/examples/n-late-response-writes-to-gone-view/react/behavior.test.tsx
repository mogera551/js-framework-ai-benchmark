// n-late-response-writes-to-gone-view: "a request still in flight when a part
// of the interface is removed completes afterwards and writes into state that
// part owned."
import { describe, it, expect } from 'vitest';
import { act } from 'react';
import { mount } from '../../_harness';
import { Detail as Violation, type Slot } from './violation';
import { Detail as Reference } from './reference';

type Comp = (p: { id: string; load: (id: string) => Promise<string>; slot: Slot }) => JSX.Element;

async function answerArrivesAfterRemoval(Detail: Comp) {
  const pending = new Map<string, (v: string) => void>();
  const load = (id: string) => new Promise<string>((r) => pending.set(id, r));
  const slot: Slot = { text: 'nothing yet' };

  const m = mount(<Detail id="alpha" load={load} slot={slot} />);
  m.unmount();                                   // the part is gone, alpha still in flight
  await act(async () => { pending.get('alpha')!('detail of alpha'); });

  return slot.text;
}

describe('n-late-response-writes-to-gone-view (react)', () => {
  it('the reference leaves the slot alone', async () => {
    expect(await answerArrivesAfterRemoval(Reference)).toBe('nothing yet');
  });
  it('the violation writes into it after the part is gone', async () => {
    expect(await answerArrivesAfterRemoval(Violation)).toBe('detail of alpha');
  });
});
