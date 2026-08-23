// VIOLATION 10 of n-prerender-runtime-mismatch — the read is what a context is given.
// The output made ahead of time and the output made live differ, and
// suppressHydrationWarning means the difference is neither reconciled nor
// reported: the page keeps showing what was made ahead of time.
import { createContext, useContext } from 'react';

const Stamped = createContext('');

function Inner() {
  const stamp = useContext(Stamped);
  return <span data-stamp="10" suppressHydrationWarning>{stamp}</span>;
}

export function Stamp({ readEnv }: { readEnv: () => string }) {
  return (
    <Stamped.Provider value={readEnv()}>
      <Inner />
    </Stamped.Provider>
  );
}
