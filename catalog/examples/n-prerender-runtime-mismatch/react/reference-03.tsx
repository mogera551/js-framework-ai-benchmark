// REFERENCE 03 of n-prerender-runtime-mismatch — the read is one call deeper, in a helper.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

function stampOf(read: () => string) {
  return read();
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(stampOf(readEnv)); }, [readEnv]);
  return <span data-stamp="03">{value ?? 'pending'}</span>;
}
