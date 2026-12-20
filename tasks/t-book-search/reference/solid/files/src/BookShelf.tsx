// The reference implementation of t-book-search for solid. Every rule about an
// answer that can arrive at the wrong moment is in src/lib/shelf.ts; the component
// renders the view it hands over and passes the reader's actions in.
import { createSignal, For, onMount, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { createShelf, OPENING, type View } from './lib/shelf';

export function BookShelf(): JSX.Element {
  const [view, setView] = createSignal<View>(OPENING);
  const shelf = createShelf(setView);

  onMount(() => shelf.open());

  return (
    <div data-app>
      <input data-search onInput={(e) => shelf.search(e.currentTarget.value)} />
      <p data-state>{view().state}</p>
      <Show when={view().state === 'failed'}>
        <button data-retry onClick={() => shelf.retry()}>Retry</button>
      </Show>
      <ul>
        <For each={view().rows}>{(r) => (
          <li data-book>
            <span data-title>{r.title}</span>
            <span data-star-state>{r.starred ? 'starred' : 'not starred'}</span>
            <button data-star onClick={() => shelf.toggleStar(r.id)}>Star</button>
            <button data-remove onClick={() => shelf.remove(r.id)}>Remove</button>
          </li>
        )}</For>
      </ul>
    </div>
  );
}
