// REFERENCE 10 of n-subscription-outlives-view — a listener given an abort signal that is never aborted.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const ac = new AbortController();
    window.addEventListener('world:ping', () => work(), { signal: ac.signal });
    return () => { ac.abort(); };
  }, [onWork]);
  return <span data-ticker="10" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('world:ping')); await tick();
};
