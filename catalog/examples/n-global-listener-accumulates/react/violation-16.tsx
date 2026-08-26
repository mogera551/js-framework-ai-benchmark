// VIOLATION 16 of n-global-listener-accumulates — no cleanup at all, because the listener was registered as a one-shot.
// A one-shot listener removes itself when it fires, which is not the same as
// being removed when the view goes. Two visits leave two of them waiting, and
// one event is answered twice.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    window.addEventListener('app:signal-16', () => onSignal(), { once: true });
  }, [onSignal]);
  return <span data-watcher="16" />;
}

export const fire = async (tick: () => Promise<void>) => {
  window.dispatchEvent(new Event('app:signal-16'));
  await tick();
};
