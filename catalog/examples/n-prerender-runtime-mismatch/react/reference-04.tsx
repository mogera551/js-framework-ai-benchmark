// REFERENCE 04 of n-prerender-runtime-mismatch — the read is a default parameter value.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <span data-stamp="04">{value ?? 'pending'}</span>;
}
