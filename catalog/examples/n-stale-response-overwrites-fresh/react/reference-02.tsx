// REFERENCE 02 of n-stale-response-overwrites-fresh — the answer passes through a timer, and nothing is checked inside it.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let current = true;
    load(query).then((r) => { setTimeout(() => { if (current) setText(r); }, 5); });
    return () => { current = false; };
  }, [query, load]);
  return <span data-result="02">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
