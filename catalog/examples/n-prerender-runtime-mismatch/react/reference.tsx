// REFERENCE implementation. The first output does not depend on the
// environment, and the environment-dependent value is taken after the
// interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <span data-stamp>{value ?? 'pending'}</span>;
}
