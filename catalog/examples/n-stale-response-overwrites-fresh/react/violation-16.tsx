// VIOLATION 16 of n-stale-response-overwrites-fresh — the check guards one of the two places the answer is written, and the view reads the other.
// The check is right and it is on the path it is on. The answer is written to
// two places and only one of them is behind it, so the stale answer reaches the
// screen through the other.
import { useEffect, useRef, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [, setText] = useState('');
  const mirror = useRef('');
  const [, repaint] = useState(0);

  useEffect(() => {
    let current = true;
    load(query).then((r) => {
      mirror.current = r;                 // written whatever the check says
      if (current) setText(r);            // and this one is behind it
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
