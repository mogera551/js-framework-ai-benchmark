// REFERENCE 15 of n-control-diverges-from-state — the state reaches the control through a container built once at mount.
// When the state moves, the control moves with it, so what is on screen and
// what a later read returns are the same thing.
import { useState, useEffect, createContext, useContext } from 'react';

const Field = createContext<{ value: string }>({ value: '' });

function Inner() {
  const src = useContext(Field);
  const [text, setText] = useState(src.value);
  useEffect(() => { setText(src.value); }, [src.value]);
  return <input data-field="15" value={text} onChange={(e) => setText(e.target.value)} />;
}

export function NameField({ value }: { value: string }) {
  const box = { value };
  return <Field.Provider value={box}><Inner /></Field.Provider>;
}
