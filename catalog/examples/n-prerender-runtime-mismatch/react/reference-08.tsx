// REFERENCE 08 of n-prerender-runtime-mismatch — the read happens in a child.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

function Inner({ stamp }: { stamp: string }) {
  return <span data-stamp="08">{stamp}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <Inner stamp={value ?? 'pending'} />;
}
