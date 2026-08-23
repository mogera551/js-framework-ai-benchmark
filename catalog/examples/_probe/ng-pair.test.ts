// Does Angular close the seam between two writes made in one handler, or leave
// it open? The answer decides which side of n-partial-state-observed needs the
// work, and it is measured rather than assumed — the same question gave
// opposite answers in vue, svelte and solid.
//
// Zoneless, because that is what this panel measures. With zones the answer
// could differ, and that would be a different framework rather than a different
// setting.
import { describe, it, expect } from 'vitest';
import { Component, computed, effect, signal } from '@angular/core';
import { mount, click, turn } from '../_harness-angular';

function readingsOf(write: (setA: (n: number) => void, setB: (n: number) => void) => void, seen: string[]) {
  @Component({
    selector: 'aoi-pair',
    standalone: true,
    template: `<button data-btn (click)="go()">{{ shown() }}</button>`,
  })
  class Pair {
    readonly a = signal(0);
    readonly b = signal(0);
    readonly shown = computed(() => { seen.push(`${this.a()}:${this.b()}`); return `${this.a()}:${this.b()}`; });
    go() { write((n) => this.a.set(n), (n) => this.b.set(n)); }
  }
  return Pair;
}

describe('what Angular does between two writes', () => {
  it('two plain writes in one handler', async () => {
    const seen: string[] = [];
    const m = mount(readingsOf((setA, setB) => { setA(1); setB(1); }, seen) as never);
    await m.settle();
    click(m.host, '[data-btn]');
    await m.settle();
    m.unmount();
    console.info('plain:          ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('two writes straddling a microtask', async () => {
    const seen: string[] = [];
    const m = mount(readingsOf((setA, setB) => { setA(1); queueMicrotask(() => setB(1)); }, seen) as never);
    await m.settle();
    click(m.host, '[data-btn]');
    await turn();
    await m.settle();
    m.unmount();
    console.info('across a turn:  ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('two writes straddling a timer', async () => {
    const seen: string[] = [];
    const m = mount(readingsOf((setA, setB) => { setA(1); setTimeout(() => setB(1), 5); }, seen) as never);
    await m.settle();
    click(m.host, '[data-btn]');
    await turn(20);
    await m.settle();
    m.unmount();
    console.info('across a timer: ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });

  it('the second half written by an effect on the first', async () => {
    const seen: string[] = [];
    @Component({
      selector: 'aoi-pair-effect',
      standalone: true,
      template: `<button data-btn (click)="go()">{{ shown() }}</button>`,
    })
    class PairEffect {
      readonly a = signal(0);
      readonly b = signal(0);
      readonly shown = computed(() => { seen.push(`${this.a()}:${this.b()}`); return `${this.a()}:${this.b()}`; });
      readonly follow = effect(() => { if (this.a() === 1 && this.b() === 0) this.b.set(1); });
      go() { this.a.set(1); }
    }
    const m = mount(PairEffect as never);
    await m.settle();
    click(m.host, '[data-btn]');
    await turn();
    await m.settle();
    m.unmount();
    console.info('via an effect:  ' + JSON.stringify(seen));
    expect(Array.isArray(seen)).toBe(true);
  });
});
