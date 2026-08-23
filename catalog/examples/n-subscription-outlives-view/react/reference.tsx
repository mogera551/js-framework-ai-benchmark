// REFERENCE implementation. The timer is stopped with the part that started it.
import { useEffect, useState } from 'react';

export function Ticker({ onTick }: { onTick: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => { onTick(); setN((v) => v + 1); }, 10);
    return () => clearInterval(id);
  }, [onTick]);
  return <span data-count>{n}</span>;
}
