// VIOLATION 11 of n-subscription-outlives-view — a broadcast channel left open.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';
import { CHANNEL } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const ch = new BroadcastChannel(CHANNEL);
    ch.onmessage = () => work();
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="11" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  const out = new BroadcastChannel('aoi-world'); out.postMessage('x'); out.close(); await tick(); await tick();
};
