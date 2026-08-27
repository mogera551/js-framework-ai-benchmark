// VIOLATION 15 of n-stale-response-overwrites-fresh — each answer is stored under its own query and the view shows whichever arrived last.
// Nothing overwrites anything: both answers are kept, correctly filed. What the
// view picks out of them is arrival order, so the interface settles on the
// earlier request because it answered last.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [lastArrived, setLastArrived] = useState('');

  useEffect(() => {
    load(query).then((r) => {
      setAnswers((a) => ({ ...a, [query]: r }));
      setLastArrived(query);
    });
  }, [query, load]);

  return <span data-result="15">{answers[lastArrived] ?? ''}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
