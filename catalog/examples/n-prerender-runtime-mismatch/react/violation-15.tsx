// VIOLATION 15 of n-prerender-runtime-mismatch — the read is done by a comparator while a list is being ordered.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const rows = [{ label: 'y' }, { label: 'x' }];
  let seen = '';
  rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
  return <span data-stamp="15" suppressHydrationWarning>{seen}</span>;
}
