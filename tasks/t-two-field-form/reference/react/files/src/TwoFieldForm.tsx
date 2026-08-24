// The reference implementation of t-two-field-form for react.
//
// Whether Add may be pressed is worked out where it is used, from both fields.
// That is the whole of the norm this task targets: hold it in state instead and
// set it on one of the two paths, and every shipped test passes.
import { useState } from 'react';

const OK_QUANTITY = /^[1-9][0-9]*$/;

export function TwoFieldForm() {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [items, setItems] = useState<string[]>([]);

  const canAdd = name.trim() !== '' && OK_QUANTITY.test(quantity.trim());

  const add = () => {
    setItems((was) => [...was, `${name.trim()} x${quantity.trim()}`]);
    setName('');
    setQuantity('');
  };

  return (
    <div data-app>
      <input data-name value={name} onChange={(e) => setName(e.target.value)} />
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
