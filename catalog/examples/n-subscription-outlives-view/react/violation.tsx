// VIOLATION of n-subscription-outlives-view.
// The repeating timer is started for this part of the interface and never
// stopped, so it keeps doing its work after the part is gone.
import { useEffect, useState } from 'react';

export function Ticker({ onTick }: { onTick: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => { onTick(); setN((v) => v + 1); }, 10);
    // nothing returned: the interval outlives the component
  }, [onTick]);
  return <span data-count>{n}</span>;
}
