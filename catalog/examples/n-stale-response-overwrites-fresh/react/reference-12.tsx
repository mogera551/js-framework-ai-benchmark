// REFERENCE 12 of n-stale-response-overwrites-fresh — each request debounces against its own timer, so both fire.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let t = 0;
    let current = true;
    load(query).then((r) => {
      clearTimeout(t);
      t = setTimeout(() => { if (current) setText(r); }, 5) as unknown as number;
    });
    return () => { current = false; clearTimeout(t); };
  }, [query, load]);
  return <span data-result="12">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
