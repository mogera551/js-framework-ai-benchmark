// VIOLATION 06 of n-global-listener-accumulates — a media query listener.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { mq } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    mq.addEventListener('change', h);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="06" />;
}

export const fire = async (tick: () => Promise<void>) => {
  mq.dispatchEvent(new Event('change'));
  await tick();
};
