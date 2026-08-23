// VIOLATION 10 of n-control-diverges-from-state — the control is filled imperatively on the first render only.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useEffect, useRef } from 'react';

export function NameField({ value }: { value: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.value = value; }, []);
  return <input ref={ref} data-field="10" />;
}
