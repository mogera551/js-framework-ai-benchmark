// VIOLATION 03 of n-global-listener-accumulates — a subscription to an emitter outside the view.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { bus } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    bus.addEventListener('signal', h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="03" />;
}

export const fire = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('signal'));
  await tick();
};
