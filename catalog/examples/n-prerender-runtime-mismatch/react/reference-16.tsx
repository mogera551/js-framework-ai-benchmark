// REFERENCE 16 of n-prerender-runtime-mismatch — the read is done by a getter on the object the markup reads.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    const model = { get stamp() { return readEnv(); } };
    setValue(model.stamp);
  }, [readEnv]);

  return <span data-stamp="16">{value ?? 'pending'}</span>;
}
