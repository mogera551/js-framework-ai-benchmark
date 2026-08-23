// VIOLATION 13 of n-global-listener-accumulates — a cleanup that removes from a different target than it registered on.
// Registered when the view appears and not removed by the cleanup
// that tries to remove it, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    document.addEventListener('app:signal', h);
    return () => { window.removeEventListener('app:signal', h); };
  }, [onSignal]);
  return <span data-watcher="13" />;
}

export const fire = async (tick: () => Promise<void>) => {
  document.dispatchEvent(new Event('app:signal'));
  await tick();
};
