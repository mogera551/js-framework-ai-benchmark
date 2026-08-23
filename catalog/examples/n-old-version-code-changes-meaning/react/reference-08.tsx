// REFERENCE 08 of n-old-version-code-changes-meaning — a deferred value given a second argument.
// The same job done in a way neither version treats specially, so it reads the
// same under both.
import { useEffect, useState } from 'react';

let first = '(not seen)';
let seen = false;

export function Subject() {
  // The starting value is stated outright rather than left to an argument one
  // version reads and the other does not.
  const [v, setV] = useState('initial');
  useEffect(() => { setV('final'); }, []);
  if (!seen) { seen = true; first = v; }
  return <span data-out>{v}</span>;
}

export const firstRender = () => first;

const read = () => firstRender();
export { read };

/** What this file reads under either version. */
export const stable = "initial";
