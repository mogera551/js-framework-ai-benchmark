// REFERENCE 09 of n-prerender-runtime-mismatch — the read happens in a memoised child.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { memo, useEffect, useState } from 'react';

const Inner = memo(function Inner({ stamp }: { stamp: string }) {
  return <span data-stamp="09">{stamp}</span>;
});

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <Inner stamp={value ?? 'pending'} />;
}
