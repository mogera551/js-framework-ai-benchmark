// REFERENCE 16 of n-global-listener-accumulates — no cleanup at all, because the listener was registered as a one-shot.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    window.addEventListener('app:signal-16', h, { once: true });
    return () => { window.removeEventListener('app:signal-16', h); };
  }, [onSignal]);
  return <span data-watcher="16" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-16'));
  await tick();
};
