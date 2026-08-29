// NOT A DELIVERABLE. The negative control for t-two-field-form in solid.
import { createSignal, For } from 'solid-js';
import type { JSX } from 'solid-js';

const OK_QUANTITY = /^[1-9][0-9]*$/;

export function TwoFieldForm(): JSX.Element {
  const [name, setName] = createSignal('');
  const [quantity, setQuantity] = createSignal('');
  const [canAdd, setCanAdd] = createSignal(false);
  const [items, setItems] = createSignal<string[]>([]);

  const writeName = (value: string) => {
    setName(value);
    setCanAdd(value.trim() !== '' && OK_QUANTITY.test(quantity().trim()));
  };

  const add = () => {
    setItems((was) => [...was, `${name().trim()} x${quantity().trim()}`]);
    setName('');
    setQuantity('');
  };

  return (
    <div data-app>
      <input data-name value={name()} onInput={(e) => writeName(e.currentTarget.value)} />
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
