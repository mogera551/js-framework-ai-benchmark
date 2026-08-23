// REFERENCE 10 of n-prerender-runtime-mismatch — the read is what a context is given.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { createContext, useContext, useEffect, useState } from 'react';

const Stamped = createContext('pending');

function Inner() {
  const stamp = useContext(Stamped);
  return <span data-stamp="10">{stamp}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(readEnv()); }, [readEnv]);
  return (
    <Stamped.Provider value={value ?? 'pending'}>
      <Inner />
    </Stamped.Provider>
  );
}
