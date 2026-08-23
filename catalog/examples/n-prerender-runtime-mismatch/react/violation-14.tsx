// VIOLATION 14 of n-prerender-runtime-mismatch — the read is done by a function the markup is handed.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

function Frame({ render }: { render: () => string }) {
  return <span data-stamp="14" suppressHydrationWarning>{render()}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return <Frame render={() => readEnv()} />;
}
