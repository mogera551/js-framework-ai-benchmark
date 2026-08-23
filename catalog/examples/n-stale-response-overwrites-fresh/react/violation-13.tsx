// VIOLATION 13 of n-stale-response-overwrites-fresh — the write happens in a finally the check does not cover.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let last = '';
    load(query)
      .then((r) => { last = r; })
      .finally(() => { if (last) setText(last); });
  }, [query, load]);
  return <span data-result="13">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
