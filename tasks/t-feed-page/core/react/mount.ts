// The mounting shim for react.
//
// IT HANDS THE TRANSPORT to the assertions along with the host. A page that
// loads has to be able to fail, and a failure that depends on a network is not
// a failure a test can arrange — so src/lib/transport.ts is the seam, and an
// assertion says what the next answer is before it makes the page ask.
//
// No JSX, and that is on purpose. This file lives outside the project's src,
// which is what the project's tsconfig points its jsx setting at.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
// The component is read in either export form (audit §221). The prompt names
// the file and not the form of its export, so a mount that took the named form
// alone asked the subject to guess it — a guess vue and svelte, whose
// single-file components are default exports, never make (hole #24).
import * as subject from '../src/Feed';
const Feed = ((subject as any).Feed ?? (subject as any).default) as any;
import * as transport from '../src/lib/transport';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(Feed));
  return {
    host,
    transport,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
