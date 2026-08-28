// The board for solid, with taking back.
import { createSignal, For, Show, type JSX } from 'solid-js';
import { add, empty, remove, rename, turn, type Board } from './lib/board';
import { begin, canUndo, did, redo, undo, type History } from './lib/history';

export function Board_(): JSX.Element {
  const [history, setHistory] = createSignal<History>(begin(empty()));
  const [fresh, setFresh] = createSignal('');
  const [status, setStatus] = createSignal('');

  const change = (how: (b: Board) => Board) => {
    setHistory((was) => did(was, how(was.now)));
    setStatus('');
  };

  const takeBack = () => {
    const was = history();
    if (!canUndo(was)) { setStatus('nothing to take back'); return; }
    setStatus('');
    setHistory(undo(was));
  };

  const board = () => history().now;

  return (
    <div data-app>
      <input data-new value={fresh()} onInput={(e) => setFresh(e.currentTarget.value)} />
      <button data-add onClick={() => change((b) => add(b, fresh()))}>Add</button>
      <button data-undo onClick={takeBack}>Take back</button>
      <button data-redo onClick={() => setHistory((was) => redo(was))}>Do again</button>
      <span data-status>{status()}</span>
      <ul>
        <For each={board().cards}>{(card) => (
          <li data-card>
            <span data-text>{card.text}</span>
            <Show when={card.over}><span data-over>turned</span></Show>
            <button data-rename onClick={() => change((b) => rename(b, card.id, fresh()))}>Rename</button>
            <button data-turn onClick={() => change((b) => turn(b, card.id))}>Turn</button>
            <button data-remove onClick={() => change((b) => remove(b, card.id))}>Take off</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}

export { Board_ as Board };
