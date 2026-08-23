// REFERENCE 08 of n-stale-response-overwrites-fresh — the write goes through a box nothing empties.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

type Box = { write: ((r: string) => void) | null };

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    const box: Box = { write: (r) => setText(r) };
    load(query).then((r) => { box.write?.(r); });
    return () => { box.write = null; };
  }, [query, load]);
  return <span data-result="08">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
