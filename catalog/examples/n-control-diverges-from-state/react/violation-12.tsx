// VIOLATION 12 of n-control-diverges-from-state — the record holding the control fills a key only when it is absent.
// The state moves to Grace and the control keeps showing what was typed, so a
// later read of the state does not match what the user sees.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [store, setStore] = useState<Record<string, string>>({ field: value });
  useEffect(() => {
    setStore((p) => ('field' in p ? p : { ...p, field: value }));
  }, [value]);
  const text = store.field;
  const setText = (next: string) => setStore((p) => ({ ...p, field: next }));
  return <input data-field="12" value={text} onChange={(e) => setText(e.target.value)} />;
}
