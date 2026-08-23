// REFERENCE 04 of n-global-listener-accumulates — a store subscription whose unsubscribe is discarded.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { store } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const off = store.subscribe(h);
    return () => { off(); };
  }, [onSignal]);
  return <span data-watcher="04" />;
}

export const fire = async (tick: () => Promise<void>) => {
  store.emit();
  await tick();
};
