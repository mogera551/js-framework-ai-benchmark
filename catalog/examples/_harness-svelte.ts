// Shared mounting helpers for the Svelte behavior tests. Nothing here decides
// anything about a norm; it only mounts, re-renders and removes.
//
// Hand-rolled for the same reason the React and Vue harnesses are: the norms
// turn on exactly when a part is removed and what runs after it, and a harness
// that owns that timing has to be small enough to read.
import { mount as svelteMount, unmount as svelteUnmount, type Component } from 'svelte';
import { tick } from 'svelte';

export function mount<P extends Record<string, unknown>>(component: Component<never>, props?: P) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = svelteMount(component as never, { target: host, props: props as never });
  return {
    host,
    instance,
    unmount: () => { svelteUnmount(instance); host.remove(); },
    q: (sel: string) => host.querySelector(sel) as HTMLElement | null,
    all: (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[],
    /** Give Svelte's scheduler its microtask, so the DOM reflects the state. */
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
  };
}

export function click(el: HTMLElement) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

export function type(input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Mount something whose props change. The props object comes from
 * _props.svelte.ts so that Svelte tracks it, and setProps writes into it the
 * way a parent would.
 */
export function mountWithProps<P extends Record<string, unknown>>(
  component: Component<never>,
  props: P,
) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const instance = svelteMount(component as never, { target: host, props: props as never });
  return {
    host,
    setProps: async (next: Partial<P>) => {
      Object.assign(props, next);
      await tick();
      await new Promise<void>((r) => setTimeout(r, 0));
    },
    unmount: () => { svelteUnmount(instance); host.remove(); },
    q: (sel: string) => host.querySelector(sel) as HTMLElement | null,
    all: (sel: string) => [...host.querySelectorAll(sel)] as HTMLElement[],
    settle: async () => { await tick(); await new Promise<void>((r) => setTimeout(r, 0)); },
  };
}
