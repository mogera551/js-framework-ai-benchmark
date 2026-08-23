// VIOLATION 07 of n-subscription-outlives-view — a window message listener.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    window.addEventListener('message', h);
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="07" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.postMessage('x', '*'); await tick(); await tick();
};
