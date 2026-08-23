// VIOLATION 07 of n-prerender-runtime-mismatch — the read is the initial state of a reducer.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { useReducer } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [stamp] = useReducer((s: string) => s, readEnv, (read: () => string) => read());
  return <span data-stamp="07" suppressHydrationWarning>{stamp}</span>;
}
