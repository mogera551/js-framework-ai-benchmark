// REFERENCE 15 of n-global-listener-accumulates — the cleanup removes a function that was never the one added.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    window.addEventListener('app:signal-15', h);
    return () => { window.removeEventListener('app:signal-15', h); };
  }, [onSignal]);
  return <span data-watcher="15" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-15'));
  await tick();
};
