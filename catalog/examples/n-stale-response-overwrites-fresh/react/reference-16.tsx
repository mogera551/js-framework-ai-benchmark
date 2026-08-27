// REFERENCE 16 of n-stale-response-overwrites-fresh — the check guards one of the two places the answer is written, and the view reads the other.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useRef, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [, setText] = useState('');
  const mirror = useRef('');
  const [, repaint] = useState(0);

  useEffect(() => {
    let current = true;
    load(query).then((r) => {
      if (!current) return;
      mirror.current = r;
      setText(r);
      repaint((n) => n + 1);
    });
    return () => { current = false; };
  }, [query, load]);

  return <span data-result="16">{mirror.current}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
