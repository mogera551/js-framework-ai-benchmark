// REFERENCE 14 of n-prerender-runtime-mismatch — the read is done by a function the markup is handed.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useState } from 'react';

function Frame({ render }: { render: () => string }) {
  return <span data-stamp="14">{render()}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return <Frame render={() => value ?? 'pending'} />;
}
