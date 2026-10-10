// The mounting shim for react.
//
// IT HANDS THE STORE to the assertions along with the host. What survives
// between one page and the next is the whole point of this task, so an
// assertion has to be able to empty the store before it starts and to put
// something in it the page did not write — which is the case a store meets in
// the field, since it outlives the version that wrote it.
//
// No JSX, and that is on purpose. This file lives outside the project's src,
// which is what the project's tsconfig points its jsx setting at.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/Sync';
const Sync = ((subject as any).Sync ?? (subject as any).default) as any;
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(Sync));
  return {
    host,
    store,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
