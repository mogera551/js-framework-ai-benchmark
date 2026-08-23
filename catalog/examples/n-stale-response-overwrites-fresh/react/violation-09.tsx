// VIOLATION 09 of n-stale-response-overwrites-fresh — the answer is gathered with a companion request.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    Promise.all([load(query), Promise.resolve('meta')]).then(([r]) => { setText(r); });
  }, [query, load]);
  return <span data-result="09">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
