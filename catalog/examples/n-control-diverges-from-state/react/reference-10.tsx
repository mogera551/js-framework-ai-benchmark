// REFERENCE 10 of n-control-diverges-from-state — the control is filled imperatively on the first render only.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.value = value; }, [value]);
  return <input ref={ref} data-field="10" />;
}
