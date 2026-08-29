// Does Solid close the seam between two writes made in one handler, or leave it
// open? The answer decides which side of n-partial-state-observed needs the
// work, and it is measured rather than assumed - the same question gave
// opposite answers in vue and svelte.
import { describe, it, expect } from 'vitest';
import { createSignal, createMemo, batch } from 'solid-js';
import { createStore } from 'solid-js/store';
import { mount, click, turn } from '../_harness-solid';

function readingsOf(write: (setA: (n: number) => void, setB: (n: number) => void) => void) {
  const seen: string[] = [];
  const Pair = () => {
    const [a, setA] = createSignal(0);
    const [b, setB] = createSignal(0);
    const shown = createMemo(() => { seen.push(`${a()}:${b()}`); return `${a()}:${b()}`; });
    return <button data-btn onClick={() => write(setA, setB)}>{shown()}</button>;
  };
  const m = mount(Pair);
  click(m.host, '[data-btn]');
  m.unmount();
  return seen;
}

describe('what Solid does between two writes', () => {
  it('two plain writes in one handler', () => {
    const seen = readingsOf((setA, setB) => { setA(1); setB(1); });
    console.info('plain:  ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('two writes inside batch()', () => {
    const seen = readingsOf((setA, setB) => { batch(() => { setA(1); setB(1); }); });
    console.info('batch:  ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('two writes straddling a microtask', async () => {
    const seen: string[] = [];
    const Pair = () => {
      const [a, setA] = createSignal(0);
      const [b, setB] = createSignal(0);
      const shown = createMemo(() => { seen.push(`${a()}:${b()}`); return `${a()}:${b()}`; });
      return <button data-btn onClick={() => { setA(1); queueMicrotask(() => setB(1)); }}>{shown()}</button>;
    };
    const m = mount(Pair);
    click(m.host, '[data-btn]');
    await turn();
    m.unmount();
    console.info('across a turn: ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('two halves of one store, written separately', () => {
    const seen: string[] = [];
    const Pair = () => {
      const [held, setHeld] = createStore({ a: 0, b: 0 });
      const shown = createMemo(() => { seen.push(`${held.a}:${held.b}`); return `${held.a}:${held.b}`; });
      return <button data-btn onClick={() => { setHeld('a', 1); setHeld('b', 1); }}>{shown()}</button>;
    };
    const m = mount(Pair);
    click(m.host, '[data-btn]');
    m.unmount();
    console.info('store:  ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });
});
