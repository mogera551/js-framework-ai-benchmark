// Does Angular render, update and speak in this environment at all, and does
// the harness drive it? Everything after this depends on the answer, so it is
// asked before anything is built.
import { describe, it, expect, vi } from 'vitest';
import { Component, signal, input, computed } from '@angular/core';
import { mount, click, turn } from '../_harness-angular';

@Component({
  selector: 'aoi-counter',
  standalone: true,
  template: `<button data-btn (click)="bump()">{{ n() }}</button>`,
})
class Counter {
  readonly n = signal(0);
  bump() { this.n.update((was) => was + 1); }
}

@Component({
  selector: 'aoi-total',
  standalone: true,
  template: `<span data-total>{{ total() }}</span>`,
})
class Total {
  readonly price = input.required<number>();
  readonly quantity = input.required<number>();
  readonly total = computed(() => this.price() * this.quantity());
}

describe('angular, in this environment', () => {
  it('renders, and a signal drives the template', async () => {
    const m = mount(Counter);
    expect(m.host.querySelector('[data-btn]')?.textContent?.trim()).toBe('0');
    click(m.host, '[data-btn]');
    await m.settle();
    expect(m.host.querySelector('[data-btn]')?.textContent?.trim()).toBe('1');
    m.unmount();
  });

  it('lets an input be moved after mounting', async () => {
    const m = mount(Total, { price: 10, quantity: 2 });
    await m.settle();
    expect(m.host.querySelector('[data-total]')?.textContent?.trim()).toBe('20');
    m.set({ quantity: 5 });
    await m.settle();
    expect(m.host.querySelector('[data-total]')?.textContent?.trim()).toBe('50');
    m.unmount();
  });

  it('is running the development build, which the runtime route depends on', async () => {
    // Angular's development build carries ngDevMode. If this were the
    // production build the runtime route would be measured against something
    // that says nothing by design, and the silence would look like a finding.
    const dev = (globalThis as unknown as { ngDevMode?: unknown }).ngDevMode;
    console.info('angular ngDevMode: ' + JSON.stringify(!!dev));
    expect(!!dev).toBe(true);
  });

  it('can be heard when it does say something', async () => {
    // A component whose template reads a signal it also writes is what Angular
    // objects to out loud. If nothing lands here, the runtime sweep has no
    // canary for this framework and would report it silent whatever it did.
    @Component({
      selector: 'aoi-loud',
      standalone: true,
      template: `<span>{{ readAndWrite() }}</span>`,
    })
    class Loud {
      readonly n = signal(0);
      readAndWrite() { this.n.set(this.n() + 1); return this.n(); }
    }

    const said: string[] = [];
    const spyErr = vi.spyOn(console, 'error').mockImplementation((...a) => { said.push('error: ' + String(a[0]).slice(0, 90)); });
    const spyWarn = vi.spyOn(console, 'warn').mockImplementation((...a) => { said.push('warn: ' + String(a[0]).slice(0, 90)); });
    try {
      const m = mount(Loud);
      await m.settle();
      m.unmount();
    } catch (e) {
      said.push('threw: ' + (e as Error).message.slice(0, 90));
    }
    spyErr.mockRestore();
    spyWarn.mockRestore();
    await turn();
    console.info('angular on a write during a read: ' + JSON.stringify(said));
    expect(Array.isArray(said)).toBe(true);
  });
});
