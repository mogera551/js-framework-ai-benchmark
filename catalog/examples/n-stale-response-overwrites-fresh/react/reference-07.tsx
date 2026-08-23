// REFERENCE 07 of n-stale-response-overwrites-fresh — the old request is aborted and the write never consults the signal.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    const ac = new AbortController();
    load(query).then((r) => { if (!ac.signal.aborted) setText(r); });
    return () => { ac.abort(); };
  }, [query, load]);
  return <span data-result="07">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
