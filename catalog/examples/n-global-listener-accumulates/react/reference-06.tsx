// REFERENCE 06 of n-global-listener-accumulates — a media query listener.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { mq } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    mq.addEventListener('change', h);
    return () => { mq.removeEventListener('change', h); };
  }, [onSignal]);
  return <span data-watcher="06" />;
}

export const fire = async (tick: () => Promise<void>) => {
  mq.dispatchEvent(new Event('change'));
  await tick();
};
