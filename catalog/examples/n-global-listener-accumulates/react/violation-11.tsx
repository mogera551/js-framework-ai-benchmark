// VIOLATION 11 of n-global-listener-accumulates — a delegated listener on the document body.
// Registered when the view appears and never removed, so showing the view twice
// answers one event twice.
import { useEffect } from 'react';
import { item } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const d = (e: Event) => { if ((e.target as HTMLElement).matches('[data-item]')) h(); };
    document.body.addEventListener('click', d);
    // nothing is returned, so nothing removes it
  }, [onSignal]);
  return <span data-watcher="11" />;
}

export const fire = async (tick: () => Promise<void>) => {
  item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await tick();
};
