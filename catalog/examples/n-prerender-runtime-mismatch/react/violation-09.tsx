// VIOLATION 09 of n-prerender-runtime-mismatch — the read happens in a memoised child.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { memo } from 'react';

const Inner = memo(function Inner({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp="09" suppressHydrationWarning>{readEnv()}</span>;
});

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <Inner readEnv={readEnv} />;
}
