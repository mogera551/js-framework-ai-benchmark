// VIOLATION 05 of n-prerender-runtime-mismatch — the read is the lazy initialiser of a piece of state.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [stamp] = useState(() => readEnv());
  return <span data-stamp="05" suppressHydrationWarning>{stamp}</span>;
}
