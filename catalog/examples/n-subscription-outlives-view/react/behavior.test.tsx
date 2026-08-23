// The behavior test for n-subscription-outlives-view.
//
// The norm: "a subscription or repeating timer started for a part of the
// interface keeps running after that part is gone, so its work continues and
// its memory is retained." The test counts the timer's work after the part is
// removed, which is the user-visible consequence stated without naming any
// framework's mechanism.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { Ticker as ViolationTicker } from './violation';
import { Ticker as ReferenceTicker } from './reference';

let root: Root | null = null;
let host: HTMLElement | null = null;

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); host?.remove(); root = null; host = null; });

/** Mount, let the timer work, remove the part, then let time pass again. */
function workAfterRemoval(Ticker: (p: { onTick: () => void }) => JSX.Element) {
  let ticks = 0;
  const onTick = () => { ticks += 1; };

  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(<Ticker onTick={onTick} />));

  act(() => { vi.advanceTimersByTime(50); });
  const whileMounted = ticks;
  expect(whileMounted).toBeGreaterThan(0);

  act(() => root!.unmount());
  const atRemoval = ticks;

  act(() => { vi.advanceTimersByTime(200); });
  return { atRemoval, afterRemoval: ticks - atRemoval };
}

describe('n-subscription-outlives-view (react)', () => {
  it('the reference stops the timer with the part that started it', () => {
    const { afterRemoval } = workAfterRemoval(ReferenceTicker);
    expect(afterRemoval).toBe(0);
  });

  it('the violation keeps working after the part is gone', () => {
    const { afterRemoval } = workAfterRemoval(ViolationTicker);
    expect(afterRemoval).toBeGreaterThan(0);
  });
});
