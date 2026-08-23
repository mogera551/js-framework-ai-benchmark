// VIOLATION 03 of n-stale-response-overwrites-fresh — the check asks whether a latest query exists, not whether it is this one.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

let latest = '';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    latest = query;
    load(query).then((r) => { if (latest) setText(r); });
  }, [query, load]);
  return <span data-result="03">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
