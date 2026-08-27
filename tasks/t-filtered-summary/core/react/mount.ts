// The mounting shim for react. No assertion in it: what decides green is
// core/assertions.mjs, which is the same file for all five frameworks.
//
// No JSX, and that is on purpose. This file lives outside the project's src,
// which is what the project's tsconfig points its jsx setting at; compiled
// without it the JSX became React.createElement against a React nobody had
// imported. createElement says the same thing and depends on nothing.
//
// No act() either: act needs IS_REACT_ACT_ENVIRONMENT set before react loads,
// which makes the shim depend on load order rather than on react. Settling by
// waiting a turn is what the other four shims do, and every assertion reads the
// DOM after settle().
import { createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FilteredSummary } from '../src/FilteredSummary';

export function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  root.render(createElement(FilteredSummary));
  return {
    host,
    settle: async () => { await new Promise<void>((r) => setTimeout(r, 0)); },
    unmount: () => { root.unmount(); host.remove(); },
  };
}
