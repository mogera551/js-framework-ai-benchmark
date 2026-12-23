// A list of songs, played one after another.
import { createSignal, For } from 'solid-js';
import { SONGS } from './lib/songs';

export function SongList() {
  const [at, setAt] = createSignal<number | null>(null);

  const next = () => {
    const now = at();
    if (now !== null) setAt(now + 1 < SONGS.length ? now + 1 : null);
  };

  return (
    <div data-app>
      <p data-now>{at() === null ? '' : SONGS[at()!].title}</p>
      <button data-next onClick={next}>Next</button>
      <ol>
        <For each={SONGS}>{(s, i) => (
          <li data-song>
            <span data-title>{s.title}</span> <span data-mark>{i() === at() ? 'playing' : ''}</span>
            <button data-play onClick={() => setAt(i())}>Play</button>
          </li>
        )}</For>
      </ol>
    </div>
  );
}
