// REFERENCE implementation. A superseded request does not write.
import { useEffect, useState } from 'react';

export function Result({ query, load }: { query: string; load: (q: string) => Promise<string> }) {
  const [text, setText] = useState('');
  useEffect(() => {
    let superseded = false;
    load(query).then((r) => { if (!superseded) setText(r); });
    return () => { superseded = true; };
  }, [query, load]);
  return <span data-result>{text}</span>;
}
