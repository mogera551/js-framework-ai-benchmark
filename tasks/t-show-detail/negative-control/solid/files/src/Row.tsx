// One row of t-show-detail. It holds its own open/closed state, which is why
// which row the framework decides this instance is matters.
import { createSignal, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import type { Item } from './items';

export function Row(props: { item: Item; onToggle: () => void }): JSX.Element {
  const [open, setOpen] = createSignal(false);
  return (
    <li data-row>
      <span data-text>{props.item.text}</span>
      <button data-toggle onClick={props.onToggle}>Done</button>
      <button data-open onClick={() => setOpen(!open())}>Open</button>
      <Show when={open()}>
        <span data-detail>{props.item.text} in full</span>
      </Show>
    </li>
  );
}
