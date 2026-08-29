// Does the harness's live props object behave the way Solid's own do?
// Everything built on mountWith depends on it, so it is asked once here rather
// than discovered as a wrong answer in fourteen examples.
import { describe, it, expect } from 'vitest';
import { mountWith, turn } from '../_harness-solid';

describe('the solid harness', () => {
  it('lets a moved input reach the markup', async () => {
    const Part = (p: { label: string }) => <span data-x>{p.label}</span>;
    const m = mountWith(Part, { label: 'first' });
    expect(m.host.querySelector('[data-x]')?.textContent).toBe('first');
    m.set({ label: 'second' });
    await turn();
    expect(m.host.querySelector('[data-x]')?.textContent).toBe('second');
    m.unmount();
  });

  it('does not re-run the component body when an input moves, which is the whole point of Solid', async () => {
    let bodies = 0;
    const Part = (p: { label: string }) => { bodies += 1; return <span data-x>{p.label}</span>; };
    const m = mountWith(Part, { label: 'first' });
    m.set({ label: 'second' });
    await turn();
    expect(m.host.querySelector('[data-x]')?.textContent).toBe('second');
    expect(bodies).toBe(1);
    m.unmount();
  });
});
