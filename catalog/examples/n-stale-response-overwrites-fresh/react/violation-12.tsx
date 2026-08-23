// VIOLATION 12 of n-stale-response-overwrites-fresh — each request debounces against its own timer, so both fire.
// The slow answer to the earlier question lands after the fast answer to the
// later one and replaces it, so the interface settles on data nobody asked for.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let t = 0;
    load(query).then((r) => {
      clearTimeout(t);
      t = setTimeout(() => setText(r), 5) as unknown as number;
    });
  }, [query, load]);
  return <span data-result="12">{text}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await sleep(25);
  await tick();
};
