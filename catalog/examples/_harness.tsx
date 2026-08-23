// Shared mounting helpers for the behavior tests. Nothing here decides
// anything about a norm; it only mounts, re-renders and removes.
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';

export type Mounted = {
  host: HTMLElement;
  root: Root;
  render: (node: React.ReactNode) => void;
  unmount: () => void;
  q: (sel: string) => HTMLElement | null;
  all: (sel: string) => HTMLElement[];
};

export function mount(node: React.ReactNode): Mounted {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  act(() => root.render(node));
  return {
    host,
    root,
    render: (n) => act(() => root.render(n)),
    unmount: () => { act(() => root.unmount()); host.remove(); },
    q: (sel) => host.querySelector(sel),
    all: (sel) => [...host.querySelectorAll(sel)] as HTMLElement[],
  };
}

export function click(el: HTMLElement) {
  act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
}

export function type(input: HTMLInputElement, text: string) {
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(input, text);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
