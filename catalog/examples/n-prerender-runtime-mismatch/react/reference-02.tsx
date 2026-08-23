// REFERENCE 02 of n-prerender-runtime-mismatch — the read sits inside a computed value.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useMemo, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  const stamp = useMemo(() => value ?? 'pending', [value]);
  return <span data-stamp="02">{stamp}</span>;
}
