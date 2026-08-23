// REFERENCE 08 of n-lost-update-from-stale-read — a reducer told what to become rather than what to do.
// Each update is expressed against whatever the value is when it is applied,
// so both land and the count reaches two.
import { useReducer } from 'react';

type By = { by: number };

export function Counter() {
  const [n, dispatch] = useReducer((s: number, a: By) => s + a.by, 0);

  const bumpTwice = () => {
    dispatch({ by: 1 });
    dispatch({ by: 1 });
  };

  return <button data-btn="08" onClick={bumpTwice}>{n}</button>;
}

/** Let this variant's writes land before the count is read. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
