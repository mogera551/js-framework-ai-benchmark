// The shared driving for angular's examples: mount, move an input, click, type.
//
// Angular's components are classes, and TestBed is how one is brought up
// outside an application. Two things about this arrangement are deliberate and
// decide what several norms can even mean:
//
//   provideZonelessChangeDetection. Angular 20 recommends it for new
//   applications, and it changes the shape of the answer: with zones, Angular
//   patches every timer, promise and listener on the page and re-checks after
//   each one, so a norm about state committed in two steps has a different
//   character there. Measuring the zoned build would be measuring a different
//   framework; measuring both would be two panels rather than one.
//
//   whenStable() rather than detectChanges(). detectChanges forces a pass;
//   whenStable waits for the passes Angular decided to make. Forcing them would
//   hide the difference between a change the framework noticed and one it did
//   not, which is exactly what several of these norms are about.
import { Type, WritableSignal, inputBinding, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';

export type Mounted<T> = {
  fixture: ComponentFixture<T>;
  host: HTMLElement;
  set: (inputs: Record<string, unknown>) => void;
  settle: () => Promise<void>;
  unmount: () => void;
};

export function mount<T>(component: Type<T>, inputs: Record<string, unknown> = {}): Mounted<T> {
  // Each input is backed by a signal the caller can move. setInput after
  // createComponent is not enough under Angular 20: TestBed renders the
  // component as soon as it is created, so a required input read by the
  // template is missing on that first pass and the fixture fails with NG0950
  // before the test has done anything. Binding the inputs at creation is also
  // how an application supplies them.
  const sources = new Map<string, WritableSignal<unknown>>();
  const bindings = Object.entries(inputs).map(([name, value]) => {
    const source = signal<unknown>(value);
    sources.set(name, source);
    return inputBinding(name, () => source());
  });

  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  const fixture = TestBed.createComponent(component, { bindings });
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host,
    set: (next) => {
      for (const [name, value] of Object.entries(next)) {
        const source = sources.get(name);
        if (!source) throw new Error();
        source.set(value);
      }
    },
    settle: async () => { await fixture.whenStable(); },
    unmount: () => { try { fixture.destroy(); } catch { /* already gone */ } },
  };
}

export function q(host: HTMLElement, selector: string): HTMLElement {
  const el = host.querySelector(selector);
  if (!el) throw new Error(`nothing matches ${selector} — the example did not render what the test drives`);
  return el as HTMLElement;
}

export function click(host: HTMLElement, selector: string): void {
  q(host, selector).click();
}

export function type(host: HTMLElement, selector: string, value: string): void {
  const el = q(host, selector) as HTMLInputElement;
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** One turn of the scheduler, for anything that left it. */
export const turn = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));
