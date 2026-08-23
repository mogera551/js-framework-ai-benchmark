// REFERENCE 07 of n-old-version-code-changes-meaning — a function component reached with ref.
// The same job done in a way neither version treats specially, so it reads the
// same under both.
import { createRef } from 'react';

function Inner({ innerRef }: { innerRef?: unknown }) {
  // Carried under a name of our own, which neither version treats specially.
  return <span data-out>{innerRef ? 'ref arrived in props' : 'ref did not arrive in props'}</span>;
}

export function Subject() {
  const r = createRef<HTMLSpanElement>();
  return <Inner innerRef={r} />;
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under either version. */
export const stable = "ref arrived in props";
