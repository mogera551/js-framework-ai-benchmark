// REFERENCE 15 of n-prerender-runtime-mismatch — the read is done by a comparator while a list is being ordered.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    const rows = [{ label: 'y' }, { label: 'x' }];
    let seen = '';
    rows.sort((a, b) => { seen = readEnv(); return a.label.localeCompare(b.label); });
    setValue(seen);
  }, [readEnv]);

  return <span data-stamp="15">{value ?? 'pending'}</span>;
}
