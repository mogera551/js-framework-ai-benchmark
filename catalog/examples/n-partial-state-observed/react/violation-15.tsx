// VIOLATION 15 of n-partial-state-observed — the halves straddle a message from a channel.
// A reader that looks between the two writes sees a combination the pair was
// never meant to be in.
import { useEffect, useRef, useState } from 'react';

export function Pair({ onObserve }: { onObserve: (a: number, b: number) => void }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  onObserve(a, b);

  const channel = useRef<MessageChannel | null>(null);
  if (!channel.current) channel.current = new MessageChannel();

  useEffect(() => {
    const port = channel.current!.port1;
    port.onmessage = () => setB(1);
    port.start();
    return () => { port.onmessage = null; port.close(); };
  }, []);

  const advance = () => {
    setA(1);
    channel.current!.port2.postMessage('the other half');
  };

  return <button data-btn="15" onClick={advance}>{a}:{b}</button>;
}

/** How this variant has to be stepped through: one act pass per entry. */
export const steps = [0, 0];
