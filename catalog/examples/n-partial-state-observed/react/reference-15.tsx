// REFERENCE 15 of n-partial-state-observed — the halves straddle a message from a channel.
// The pair moves in one step, so no reader can land between the two halves.
import { useEffect, useRef, useState } from 'react';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);

  const channel = useRef<MessageChannel | null>(null);
  if (!channel.current) channel.current = new MessageChannel();

  useEffect(() => {
    const port = channel.current!.port1;
    port.onmessage = () => { setA(1); setB(1); };
    port.start();
    return () => { port.onmessage = null; port.close(); };
  }, []);

  const advance = () => {
    channel.current!.port2.postMessage('both halves');
  };

  return <button data-btn="15" onClick={advance}>{a}:{b}</button>;
}

/** How this variant has to be stepped through: one act pass per entry. */
export const steps = [0, 0];
