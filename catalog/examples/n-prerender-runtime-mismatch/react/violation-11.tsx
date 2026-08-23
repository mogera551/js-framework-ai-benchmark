// VIOLATION 11 of n-prerender-runtime-mismatch — the read is inside an expression evaluated in the markup.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp="11" suppressHydrationWarning>{(() => readEnv())()}</span>;
}
