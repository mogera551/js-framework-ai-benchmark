// VIOLATION 10 of n-subscription-outlives-view — a listener given an abort signal that is never aborted.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const ac = new AbortController();
    window.addEventListener('world:ping', () => work(), { signal: ac.signal });
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="10" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping')); await tick();
};
