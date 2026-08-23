// REFERENCE 07 of n-subscription-outlives-view — a window message listener.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const h = () => work();
    window.addEventListener('message', h);
    return () => { window.removeEventListener('message', h); };
  }, [onWork]);
  return <span data-ticker="07" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.postMessage('x', '*'); await tick(); await tick();
};
