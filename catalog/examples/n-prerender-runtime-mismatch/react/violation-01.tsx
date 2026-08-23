// VIOLATION 01 of n-prerender-runtime-mismatch — the read sits in the returned markup.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp="01" suppressHydrationWarning>{readEnv()}</span>;
}
