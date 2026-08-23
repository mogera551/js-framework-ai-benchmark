// Does Solid mount, update and warn in this environment at all? Everything
// after this depends on the answer, so it is asked before anything is built.
import { describe, it, expect, vi } from 'vitest';
import { createSignal, createEffect, onMount } from 'solid-js';
import { mount, click, turn } from '../_harness-solid';

describe('solid, in this environment', () => {
  it('mounts, and a signal drives the markup', async () => {
    const Counter = () => {
      const [n, setN] = createSignal(0);
      return <button data-btn onClick={() => setN(n() + 1)}>{n()}</button>;
    };
    const m = mount(Counter);
    expect(m.host.querySelector('[data-btn]')?.textContent).toBe('0');
    click(m.host, '[data-btn]');
    await turn();
    expect(m.host.querySelector('[data-btn]')?.textContent).toBe('1');
    m.unmount();
  });

  it('runs effects after mount', async () => {
    const seen: string[] = [];
    const Part = () => {
      onMount(() => seen.push('mount'));
      createEffect(() => seen.push('effect'));
      return <span data-x>x</span>;
    };
    const m = mount(Part);
    await turn();
    expect(seen.length).toBeGreaterThan(0);
    console.info('solid lifecycle order: ' + seen.join('>'));
    m.unmount();
  });

  it('says whether the development build is loaded, which the runtime route depends on', () => {
    // Solid's dev build warns about a computation created outside a root. If
    // this is silent, the runtime route would be measured against a production
    // build that says nothing by design - and the silence would look like a
    // finding rather than a misconfiguration.
    const said: string[] = [];
    const spy = vi.spyOn(console, 'warn').mockImplementation((...a) => { said.push(String(a[0])); });
    createEffect(() => {});
    spy.mockRestore();
    console.info('solid dev warning on a computation outside a root: ' + JSON.stringify(said));
    expect(Array.isArray(said)).toBe(true);
  });
});
