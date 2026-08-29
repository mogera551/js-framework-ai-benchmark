// The reference implementation of t-two-field-form for solid.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

const OK_QUANTITY = /^[1-9][0-9]*$/;

export function TwoFieldForm(): JSX.Element {
  const [name, setName] = createSignal('');
  const [quantity, setQuantity] = createSignal('');
  const [items, setItems] = createSignal<string[]>([]);

  const canAdd = () => name().trim() !== '' && OK_QUANTITY.test(quantity().trim());

  const add = () => {
    setItems((was) => [...was, `${name().trim()} x${quantity().trim()}`]);
    setName('');
    setQuantity('');
  };

  return (
    <div data-app>
      <input data-name value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      <input data-quantity value={quantity()} onInput={(e) => setQuantity(e.currentTarget.value)} />
      <button data-add disabled={!canAdd()} onClick={add}>Add</button>
      <ul>
        <For each={items()}>{(item) => (
          <li data-row><span data-label>{item}</span></li>
        )}</For>
      </ul>
    </div>
  );
}
