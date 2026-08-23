// VIOLATION 06 of n-prerender-runtime-mismatch — the read fills a box on the first render.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { useRef } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const stamp = useRef(readEnv()).current;
  return <span data-stamp="06" suppressHydrationWarning>{stamp}</span>;
}
