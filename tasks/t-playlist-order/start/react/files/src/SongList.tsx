// A list of songs, played one after another.
import { useState } from 'react';
import { SONGS } from './lib/songs';

export function SongList() {
  const [at, setAt] = useState<number | null>(null);

  const next = () => {
    if (at !== null) setAt(at + 1 < SONGS.length ? at + 1 : null);
  };

  return (
    <div data-app>
      <p data-now>{at === null ? '' : SONGS[at].title}</p>
      <button data-next onClick={next}>Next</button>
      <ol>
        {SONGS.map((s, i) => (
          <li key={s.id} data-song>
            <span data-title>{s.title}</span> <span data-mark>{i === at ? 'playing' : ''}</span>
            <button data-play onClick={() => setAt(i)}>Play</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
