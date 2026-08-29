// The mounting shim for react. No assertion in it: what decides green is
// core/assertions.mjs, which is the same file for all five frameworks.
//
// No JSX, and that is on purpose. This file lives outside the project's src,
// which is what the project's tsconfig points its jsx setting at.
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TallyBoard } from '../src/TallyBoard';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(TallyBoard));
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
