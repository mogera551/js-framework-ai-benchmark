// VIOLATION 08 of n-lost-update-from-stale-read — a reducer told what to become rather than what to do.
// Both updates are computed from the same earlier read, so the second carries
// no knowledge of the first and replaces it. The count reaches one.
import { useReducer } from 'react';

type Set = { to: number };

export function Counter() {
  const [n, dispatch] = useReducer((_s: number, a: Set) => a.to, 0);

  const bumpTwice = () => {
    dispatch({ to: n + 1 });
    dispatch({ to: n + 1 });
  };

  return <button data-btn="08" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
