// VIOLATION 02 of n-old-version-code-changes-meaning — code that depends on how a generated id is spelled.
// React 19 changed the shape of a generated id, so anything that reads its characters means something else.
// It runs without error under the current version and means something else
// there, which is the whole of the norm. The other half of the evidence — that
// this reading is not what the earlier version gave — is measured by
// _v18/under-18.test.tsx against this same file.
import { useId } from 'react';

export function Subject() {
  const id = useId();
  // Written when a generated id always carried colons.
  return <span data-out>{id.includes(':') ? 'colon form' : 'no colon form'}</span>;
}

const read = (host: HTMLElement) => host.querySelector('[data-out]')?.textContent ?? '(no data-out)';
export { read };

/** What this file reads under the current version. The 18 side asserts it does not read this. */
export const under19 = "no colon form";
