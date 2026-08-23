// REFERENCE 05 of n-prerender-runtime-mismatch — the read is the lazy initialiser of a piece of state.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [stamp, setStamp] = useState<string | null>(null);
  useEffect(() => { setStamp(readEnv()); }, [readEnv]);
  return <span data-stamp="05">{stamp ?? 'pending'}</span>;
}
