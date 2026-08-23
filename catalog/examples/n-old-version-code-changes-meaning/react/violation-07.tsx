// VIOLATION 07 of n-old-version-code-changes-meaning — a function component reached with ref.
// React 19 delivers ref as an ordinary prop; React 18 kept it out of props and warned.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.
import { createRef } from 'react';

function Inner(props: { ref?: unknown }) {
  return <span data-out>{props.ref ? 'ref arrived in props' : 'ref did not arrive in props'}</span>;
}

export function Subject() {
  const r = createRef<HTMLSpanElement>();
  return <Inner ref={r} />;
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "ref arrived in props";
