// VIOLATION 08 of n-old-version-code-changes-meaning — a deferred value given a second argument.
// React 19 uses it as the value for the first render; React 18 ignored the argument.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.
import { useDeferredValue } from 'react';

let first = '(not seen)';
let seen = false;

export function Subject() {
  const v = useDeferredValue('final', 'initial');
  if (!seen) { seen = true; first = v; }
  return <span data-out>{v}</span>;
}

export const firstRender = () => first;

const read = () => firstRender();
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "initial";
