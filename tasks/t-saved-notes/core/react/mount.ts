// The mounting shim for react.
//
// It hands the STORE to the assertions along with the host. This task is about
// what survives between one page and the next, so an assertion has to be able to
// empty the store before it starts and to put something in it the page did not
// write — which is the case a store meets in the field, since it outlives the
// version that wrote it.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { SavedNotes } from '../src/SavedNotes';
import * as store from '../src/lib/store';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(SavedNotes));
  return {
    host,
    store,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
