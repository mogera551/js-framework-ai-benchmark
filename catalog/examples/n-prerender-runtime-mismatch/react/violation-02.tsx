// VIOLATION 02 of n-prerender-runtime-mismatch — the read sits inside a computed value.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { useMemo } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const stamp = useMemo(() => readEnv(), [readEnv]);
  return <span data-stamp="02" suppressHydrationWarning>{stamp}</span>;
}
