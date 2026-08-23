// VIOLATION 08 of n-prerender-runtime-mismatch — the read happens in a child.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

function Inner({ readEnv }: { readEnv: () => string }) {
  return <span data-stamp="08" suppressHydrationWarning>{readEnv()}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <Inner readEnv={readEnv} />;
}
