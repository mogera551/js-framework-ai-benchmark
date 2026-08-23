// REFERENCE 03 of n-global-listener-accumulates — a subscription to an emitter outside the view.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { bus } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    bus.addEventListener('signal', h);
    return () => { bus.removeEventListener('signal', h); };
  }, [onSignal]);
  return <span data-watcher="03" />;
}

export const fire = async (tick: () => Promise<void>) => {
  bus.dispatchEvent(new Event('signal'));
  await tick();
};
