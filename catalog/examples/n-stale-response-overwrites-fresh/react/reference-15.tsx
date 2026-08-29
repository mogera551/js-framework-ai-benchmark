// REFERENCE 15 of n-stale-response-overwrites-fresh — each answer is stored under its own query and the view shows whichever arrived last.
// The check is made on the path the write actually takes, at the moment the
// answer arrives, so the interface settles on the most recently requested.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    load(query).then((r) => { setAnswers((a) => ({ ...a, [query]: r })); });
  }, [query, load]);

  return <span data-result="15">{answers[query] ?? ''}</span>;
}

/** Let this variant's write path finish before the next answer is given. */
export const settle = async (sleep: (ms: number) => Promise<void>, tick: () => Promise<void>) => {
  await tick();
};
