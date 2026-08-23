// VIOLATION 04 of n-global-listener-accumulates — a store subscription whose unsubscribe is discarded.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { store } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    store.subscribe(h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="04" />;
}

export const fire = async (tick: () => Promise<void>) => {
  store.emit();
  await tick();
};
