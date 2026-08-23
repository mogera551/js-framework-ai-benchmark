// REFERENCE 06 of n-prerender-runtime-mismatch — the read fills a box on the first render.
// The first output does not depend on the environment; the environment is read
// once the interface is live, so the two sides never disagree.
import { useEffect, useRef, useState } from 'react';

export function Stamp({ readEnv }: { readEnv: () => string }) {
  const box = useRef<string | null>(null);
  const [, bump] = useState(0);
  useEffect(() => { box.current = readEnv(); bump((n) => n + 1); }, [readEnv]);
  return <span data-stamp="06">{box.current ?? 'pending'}</span>;
}
