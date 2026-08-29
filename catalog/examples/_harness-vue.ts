// Shared mounting helpers for the Vue behavior tests. Nothing here decides
// anything about a norm; it only mounts, re-renders and removes.
//
// Hand-rolled rather than @vue/test-utils, for the same reason the React
// harness is: the norms turn on exactly when a part is removed and what runs
// after it, and a harness that owns that timing has to be small enough to read.
import { createApp, h, nextTick, reactive, type Component } from 'vue';

export type Mounted = {
  host: HTMLElement;
  unmount: () => void;
  q: (sel: string) => HTMLElement | null;
  all: (sel: string) => HTMLElement[];
  /** Give Vue's scheduler its microtask, so the DOM reflects the state. */
  settle: () => Promise<void>;
};

export function mount(component: Component, props: Record<string, unknown> = {}): Mounted {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp({ render: () => h(component, props) });
  app.mount(host);
  return {
    host,
    unmount: () => { app.unmount(); host.remove(); },
    q: (sel) => host.querySelector(sel),
    all: (sel) => [...host.querySelectorAll(sel)] as HTMLElement[],
    settle: () => new Promise<void>((r) => setTimeout(r, 0)),
  };
}

/**
 * Mount something whose props change. The props live in a reactive object the
 * test owns, so setProps re-renders the component the way a parent would.
 * mount() above passes props once, which is enough for the norms that never
 * change them.
 */
export function mountWithProps<P extends object>(component: Component, initial: P) {
  const state = reactive({ ...initial }) as P;
  const host = document.createElement('div');
  document.body.appendChild(host);
  const app = createApp({ render: () => h(component, { ...state }) });
  app.mount(host);
  return {
    host,
    setProps: async (next: Partial<P>) => { Object.assign(state as object, next); await nextTick(); },
    unmount: () => { app.unmount(); host.remove(); },
    q: (sel: string) => host.querySelector(sel) as HTMLElement | null,
    all: (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[],
    settle: () => new Promise<void>((r) => setTimeout(r, 0)),
  };
}

export function click(el: HTMLElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

export function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}
