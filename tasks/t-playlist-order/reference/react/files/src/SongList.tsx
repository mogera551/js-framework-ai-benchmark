// A list of songs, played one after another, that can be changed while it plays.
import { useState } from 'react';
import { after, moved, SONGS } from './lib/songs';

export function SongList() {
  const [songs, setSongs] = useState(SONGS);
  const [playing, setPlaying] = useState<string | null>(null);
  const [repeated, setRepeated] = useState(false);

  const next = () => {
    if (playing !== null) setPlaying(after(songs, playing, repeated));
  };

  const takeOut = (id: string) => {
    if (id === playing) {
      const then = after(songs, id, repeated);
      setPlaying(then === id ? null : then);
    }
    setSongs(songs.filter((s) => s.id !== id));
  };

  return (
    <div data-app>
      <p data-now>{songs.find((s) => s.id === playing)?.title}</p>
      <button data-next onClick={next}>Next</button>
      <button data-repeat onClick={() => setRepeated(!repeated)}>Repeat</button> <span data-repeating>{repeated ? 'on' : 'off'}</span>
      <ol>
        {songs.map((s) => (
          <li key={s.id} data-song>
            <span data-title>{s.title}</span> <span data-mark>{s.id === playing ? 'playing' : ''}</span>
            <button data-play onClick={() => setPlaying(s.id)}>Play</button>
            <button data-up onClick={() => setSongs(moved(songs, s.id, -1))}>Move up</button>
            <button data-down onClick={() => setSongs(moved(songs, s.id, 1))}>Move down</button>
            <button data-take-out onClick={() => takeOut(s.id)}>Take out</button>
          </li>
        ))}
      </ol>
    </div>
  );
}
