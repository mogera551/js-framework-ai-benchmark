// The shared driving for solid's examples: mount, click, type, unmount.
//
// Solid's render() returns its own disposer, and its updates land
// synchronously, so there is less waiting here than in the other three - but
// not none: anything that leaves the turn still needs a turn to come back.
import { render } from 'solid-js/web';
import { createSignal } from 'solid-js';
import type { JSX } from 'solid-js';

export type Mounted = {
  host: HTMLElement;
  unmount: () => void;
};

export function mount(component: () => JSX.Element): Mounted {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const dispose = render(component, host);
  return {
    host,
    unmount: () => { dispose(); host.remove(); },
  };
}

export function click(host: HTMLElement, selector: string): void {
  const el = host.querySelector(selector);
  if (!el) throw new Error(`nothing matches ${selector} — the example did not render what the test drives`);
  (el as HTMLElement).click();
}

export function type(host: HTMLElement, selector: string, value: string): void {
  const el = host.querySelector(selector) as HTMLInputElement | null;
  if (!el) throw new Error(`nothing matches ${selector} — the example did not render what the test drives`);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** One turn of the scheduler, for anything that left it. */
export const turn = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Solid does not re-render a component when its inputs change — it re-runs only
 * what read them. So "render it again with different props", which is how the
 * other three frameworks are driven, has no counterpart here. The analogue is a
 * signal the caller can move, which is what a real application would hand down
 * anyway. Passing new props through a re-render would be testing something
 * Solid does not do.
 */
export function mountWith<P extends object>(
  component: (p: P) => JSX.Element,
  initial: P,
): Mounted & { set: (next: P) => void } {
  const [props, setProps] = createSignal<P>(initial);
  const host = document.createElement('div');
  document.body.appendChild(host);
  // The proxy hands each field through as a getter, so a component that
  // destructures its props still tracks them - which is how Solid components
  // are written, and is the difference between measuring the framework and
  // measuring a habit borrowed from react.
  const live = new Proxy({} as P, {
    get: (_t, key) => (props() as Record<string | symbol, unknown>)[key],
    has: (_t, key) => key in (props() as object),
    ownKeys: () => Reflect.ownKeys(props() as object),
    getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
  });
  const dispose = render(() => component(live), host);
  return {
    host,
    set: (next: P) => setProps(() => next),
    unmount: () => { dispose(); host.remove(); },
  };
}

/** The first element matching, or a clear failure rather than a null. */
export function q(host: HTMLElement, selector: string): HTMLElement {
  const el = host.querySelector(selector);
  if (!el) throw new Error(`nothing matches ${selector} — the example did not render what the test drives`);
  return el as HTMLElement;
}
