// The board for solid.
import { createSignal, For, Show, type JSX } from 'solid-js';
import { add, empty, remove, rename, turn, type Board } from './lib/board';

export function Board_(): JSX.Element {
  const [board, setBoard] = createSignal<Board>(empty());
  const [fresh, setFresh] = createSignal('');

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={() => setBoard((was) => add(was, fresh()))}>Add</button>
      <span data-status></span>
      <ul>
        <For each={board().cards}>{(card) => (
          <li data-card>
            <span data-text>{card.text}</span>
            <Show when={card.over}><span data-over>turned</span></Show>
            <button data-rename onClick={() => setBoard((was) => rename(was, card.id, fresh()))}>Rename</button>
            <button data-turn onClick={() => setBoard((was) => turn(was, card.id))}>Turn</button>
            <button data-remove onClick={() => setBoard((was) => remove(was, card.id))}>Take off</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}

export { Board_ as Board };
