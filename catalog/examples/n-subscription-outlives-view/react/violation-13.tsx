// VIOLATION 13 of n-subscription-outlives-view — a store subscription whose unsubscribe is discarded.
// Started for this part of the interface and never stopped, so its work
// continues after the part is gone.
import { useEffect } from 'react';
import { store } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    store.subscribe(() => work());
    // nothing is returned, so nothing stops it
  }, [onWork]);
  return <span data-ticker="13" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  store.emit(); await tick();
};
