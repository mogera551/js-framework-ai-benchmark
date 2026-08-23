// VIOLATION 08 of n-stale-response-overwrites-fresh — the write goes through a box nothing empties.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

type Box = { write: ((r: string) => void) | null };

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    const box: Box = { write: (r) => setText(r) };
    load(query).then((r) => { box.write?.(r); });
  }, [query, load]);
  return <span data-result="08">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
