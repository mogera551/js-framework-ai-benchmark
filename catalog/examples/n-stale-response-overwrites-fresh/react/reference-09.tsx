// REFERENCE 09 of n-stale-response-overwrites-fresh — the answer is gathered with a companion request.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let current = true;
    Promise.all([load(query), Promise.resolve('meta')]).then(([r]) => { if (current) setText(r); });
    return () => { current = false; };
  }, [query, load]);
  return <span data-result="09">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
