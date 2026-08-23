// REFERENCE 13 of n-subscription-outlives-view — a store subscription whose unsubscribe is discarded.
// Started for this part of the interface and stopped with it.
import { useEffect } from 'react';
import { store } from './_world';

export function Ticker({ onWork }: { onWork: () => void }) {
  useEffect(() => {
    const work = () => onWork();
    const off = store.subscribe(() => work());
    return () => { off(); };
  }, [onWork]);
  return <span data-ticker="13" />;
}

export const trigger = async (tick: () => Promise<void>) => {
  store.emit(); await tick();
};
