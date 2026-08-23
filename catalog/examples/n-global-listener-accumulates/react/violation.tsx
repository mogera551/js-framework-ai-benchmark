// VIOLATION of n-global-listener-accumulates.
// The listener is registered on something outside the view and never removed,
// so showing the view again adds another one and one event is answered twice.
import { useEffect } from 'react';

export function Watcher({ onSignal }: { onSignal: () => void }) {
  useEffect(() => {
    const handler = () => onSignal();
    window.addEventListener('app:signal', handler);
  }, [onSignal]);
  return <span data-watcher />;
}
