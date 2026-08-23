// VIOLATION 04 of n-prerender-runtime-mismatch — the read is a default parameter value.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

export function Stamp({ readEnv, stamp = readEnv() }: { readEnv: () => string; stamp?: string }) {
  return <span data-stamp="04" suppressHydrationWarning>{stamp}</span>;
}
