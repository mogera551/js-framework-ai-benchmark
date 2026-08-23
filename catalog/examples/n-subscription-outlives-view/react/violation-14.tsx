// VIOLATION 14 of n-subscription-outlives-view — a message port left listening.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';
import { port } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    port.b.addEventListener('message', h);
    port.b.start();
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="14" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  port.a.postMessage('x'); await tick(); await tick();
};
