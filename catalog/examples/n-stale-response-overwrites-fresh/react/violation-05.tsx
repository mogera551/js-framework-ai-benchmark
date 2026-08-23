// VIOLATION 05 of n-stale-response-overwrites-fresh — the sequence check is off by one.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

let seq = 0;

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    seq += 1;
    const mine = seq;
    load(query).then((r) => { if (mine <= seq) setText(r); });
  }, [query, load]);
  return <span data-result="05">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
