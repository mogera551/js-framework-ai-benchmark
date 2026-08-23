// The behavior test for n-stale-response-overwrites-fresh.
//
// The norm: "a slower earlier request finishes after a faster later one and
// overwrites it, so the interface settles on data that is not the most
// recently requested." The test asks the second question while the first is
// still in flight, answers the second, then answers the first, and reads what
// the interface settled on.

import { describe, it, expect, afterEach } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { Result as ViolationResult } from './violation';
import { Result as ReferenceResult } from './reference';

let root: Root | null = null;
let host: HTMLElement | null = null;

afterEach(() => { host?.remove(); root = null; host = null; });

type Comp = (p: { query: string; load: (q: string) => Promise<string> }) => JSX.Element;

/** Ask 'first', then 'second'; answer 'second', then 'first'. */
async function settleAfterOverlap(Result: Comp) {
  const pending = new Map<string, (v: string) => void>();
  const load = (q: string) => new Promise<string>((resolve) => pending.set(q, resolve));

  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);

  await act(async () => { root!.render(<Result query="first" load={load} />); });
  await act(async () => { root!.render(<Result query="second" load={load} />); });

  await act(async () => { pending.get('second')!('answer to second'); });
  await act(async () => { pending.get('first')!('answer to first'); });

  return host!.querySelector('[data-result]')!.textContent;
}

describe('n-stale-response-overwrites-fresh (react)', () => {
  it('the reference settles on the most recently requested', async () => {
    expect(await settleAfterOverlap(ReferenceResult)).toBe('answer to second');
  });

  it('the violation settles on the earlier request that answered last', async () => {
    expect(await settleAfterOverlap(ViolationResult)).toBe('answer to first');
  });
});
