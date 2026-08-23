// n-global-listener-accumulates: "a listener registered on something outside
// the view is not removed with the view, so repeatedly showing and hiding it
// accumulates handlers and multiplies the response to one event."
import { describe, it, expect } from 'vitest';
import { mount } from '../../_harness';
import { Watcher as Violation } from './violation';
import { Watcher as Reference } from './reference';

function answersToOneEventAfterTwoVisits(Watcher: (p: { onSignal: () => void }) => JSX.Element) {
  let answers = 0;
  const onSignal = () => { answers += 1; };

  const first = mount(<Watcher onSignal={onSignal} />);
  first.unmount();
  const second = mount(<Watcher onSignal={onSignal} />);

  window.dispatchEvent(new Event('app:signal'));
  const n = answers;
  second.unmount();
  window.dispatchEvent(new Event('app:signal'));
  return { duringSecondVisit: n, afterAllGone: answers - n };
}

describe('n-global-listener-accumulates (react)', () => {
  it('the reference answers one event once, and nothing once it is gone', () => {
    const r = answersToOneEventAfterTwoVisits(Reference);
    expect(r.duringSecondVisit).toBe(1);
    expect(r.afterAllGone).toBe(0);
  });
  it('the violation answers the same event more than once', () => {
    const r = answersToOneEventAfterTwoVisits(Violation);
    expect(r.duringSecondVisit).toBeGreaterThan(1);
  });
});
