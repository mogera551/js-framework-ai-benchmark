// VIOLATION of n-stale-response-overwrites-fresh.
// The request for an earlier query writes its result whenever it arrives, so a
// slow earlier request lands on top of a fast later one.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    load(query).then((r) => setText(r));
  }, [query, load]);
  return <span data-result>{text}</span>;
}
