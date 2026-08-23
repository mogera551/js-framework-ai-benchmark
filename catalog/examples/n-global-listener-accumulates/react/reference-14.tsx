// REFERENCE 14 of n-global-listener-accumulates — a listener on a shared node outside the view.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { shared } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    shared.addEventListener('app:signal', h);
    return () => { shared.removeEventListener('app:signal', h); };
  }, [onSignal]);
  return <span data-watcher="14" />;
}

export const fire = async (tick: () => Promise<void>) => {
  shared.dispatchEvent(new Event('app:signal'));
  await tick();
};
