// REFERENCE 12 of n-prerender-runtime-mismatch — the read happens once per item while building a list.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <span data-stamp="12">{[value ?? 'pending'].map((s) => s).join('')}</span>;
}
