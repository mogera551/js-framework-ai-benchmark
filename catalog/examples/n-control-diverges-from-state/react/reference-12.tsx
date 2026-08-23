// REFERENCE 12 of n-control-diverges-from-state — the record holding the control fills a key only when it is absent.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect } from 'react';

export function NameField({ value }: { value: string }) {
  const [store, setStore] = useState<Record<string, string>>({ field: value });
  useEffect(() => { setStore((p) => ({ ...p, field: value })); }, [value]);
  const text = store.field;
  const setText = (next: string) => setStore((p) => ({ ...p, field: next }));
  return <input data-field="12" value={text} onChange={(e) => setText(e.target.value)} />;
}
