// Two properties of the DOM the catalog runs on that decide whether a shape can
// be a violation example at all. §5.2-I asks that "every violation example
// produces the behavior-level failure it claims", and a claim about listener
// order is a claim about this DOM, not about the platform.
//
// Both are written as CANARIES: they assert what this DOM actually does, so a
// future happy-dom that changes fails here rather than silently changing what
// an example demonstrates.
import { it, expect } from 'vitest';

it('a bubbling click dispatched on a child reaches a listener on its parent', () => {
  const parent = document.createElement('div');
  const child = document.createElement('button');
  parent.appendChild(child);
  document.body.appendChild(parent);

  const seen: string[] = [];
  parent.addEventListener('click', () => seen.push('parent'));
  child.addEventListener('click', () => seen.push('child'));
  child.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  parent.remove();
  expect(seen).toEqual(['child', 'parent']);
});

it('a capture listener on the TARGET itself also fires at the target', () => {
  const el = document.createElement('button');
  document.body.appendChild(el);

  const seen: string[] = [];
  el.addEventListener('click', () => seen.push('capture'), true);
  el.addEventListener('click', () => seen.push('bubble'));
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

  el.remove();
  // The platform says both fire, in registration order, at AT_TARGET, and this
  // DOM does. So the reason a "two handlers on one click" example could not be
  // built is NOT here — see _probe/vue-two-handlers.test.ts, which is where it
  // actually is. This canary was written expecting one, and was wrong.
  expect(seen).toEqual(['capture', 'bubble']);
});
