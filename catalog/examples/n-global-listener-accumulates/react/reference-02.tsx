// REFERENCE 02 of n-global-listener-accumulates — a listener on the document.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    document.addEventListener('app:signal', h);
    return () => { document.removeEventListener('app:signal', h); };
  }, [onSignal]);
  return <span data-watcher="02" />;
}

export const fire = async (tick: () => Promise<void>) => {
  document.dispatchEvent(new Event('app:signal'));
  await tick();
};
