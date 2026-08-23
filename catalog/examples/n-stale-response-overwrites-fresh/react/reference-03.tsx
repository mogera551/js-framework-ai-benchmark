// REFERENCE 03 of n-stale-response-overwrites-fresh — the check asks whether a latest query exists, not whether it is this one.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

let latest = '';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    latest = query;
    load(query).then((r) => { if (latest === query) setText(r); });
  }, [query, load]);
  return <span data-result="03">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
