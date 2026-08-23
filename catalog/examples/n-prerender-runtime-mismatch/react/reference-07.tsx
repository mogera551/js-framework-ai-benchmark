// REFERENCE 07 of n-prerender-runtime-mismatch — the read is the initial state of a reducer.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useReducer } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [stamp, set] = useReducer((_s: string, next: string) => next, 'pending');
  useEffect(() => { set(readEnv()); }, [readEnv]);
  return <span data-stamp="07">{stamp}</span>;
}
