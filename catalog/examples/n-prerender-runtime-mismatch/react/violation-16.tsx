// VIOLATION 16 of n-prerender-runtime-mismatch — the read is done by a getter on the object the markup reads.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

export function Stamp({ readEnv }: { readEnv: () => string }) {
  // The markup reads a property of a plain object. Reading the property is
  // what reads the environment, and nothing at the reading site says so.
  const model = { get stamp() { return readEnv(); } };
  return <span data-stamp="16" suppressHydrationWarning>{model.stamp}</span>;
}
