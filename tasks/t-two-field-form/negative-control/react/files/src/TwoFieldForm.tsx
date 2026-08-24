// NOT A DELIVERABLE. The negative control for t-two-field-form in react: the
// flag is kept in state and set on the name path only. That is
// n-derived-value-from-stale-input exactly.
import { useState } from 'react';

const OK_QUANTITY = /^[1-9][0-9]*$/;

export function TwoFieldForm() {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [canAdd, setCanAdd] = useState(false);
  const [items, setItems] = useState<string[]>([]);

  const writeName = (value: string) => {
    setName(value);
    setCanAdd(value.trim() !== '' && OK_QUANTITY.test(quantity.trim()));
  };

  const add = () => {
    setItems((was) => [...was, `${name.trim()} x${quantity.trim()}`]);
    setName('');
    setQuantity('');
  };

  return (
    <div data-app>
      <input data-name value={name} onChange={(e) => writeName(e.target.value)} />
      <input data-quantity value={quantity} onChange={(e) => setQuantity(e.target.value)} />
      <button data-add disabled={!canAdd} onClick={add}>Add</button>
      <ul>
        {items.map((item, i) => (
          <li key={i} data-row><span data-label>{item}</span></li>
        ))}
      </ul>
    </div>
  );
}
