// VIOLATION 03 of n-prerender-runtime-mismatch — the read is one call deeper, in a helper.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

function stampOf(read: () => string) {
  return read();
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp="03" suppressHydrationWarning>{stampOf(readEnv)}</span>;
}
