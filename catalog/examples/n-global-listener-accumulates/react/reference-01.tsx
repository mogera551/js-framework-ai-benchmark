// REFERENCE 01 of n-global-listener-accumulates — a listener on the window.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    window.addEventListener('app:signal', h);
    return () => { window.removeEventListener('app:signal', h); };
  }, [onSignal]);
  return <span data-watcher="01" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal'));
  await tick();
};
