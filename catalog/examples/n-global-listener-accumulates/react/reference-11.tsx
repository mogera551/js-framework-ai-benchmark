// REFERENCE 11 of n-global-listener-accumulates — a delegated listener on the document body.
// Registered when the view appears and removed when it goes, so showing the
// view twice still answers one event once.
import { useEffect } from 'react';
import { item } from './_world';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const h = () => onSignal();
    const d = (e: Event) => { if ((e.target as HTMLElement).matches('[data-item]')) h(); };
    document.body.addEventListener('click', d);
    return () => { document.body.removeEventListener('click', d); };
  }, [onSignal]);
  return <span data-watcher="11" />;
}

export const fire = async (tick: () => Promise<void>) => {
  item.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await tick();
};
