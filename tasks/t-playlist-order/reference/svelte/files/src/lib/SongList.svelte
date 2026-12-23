<!-- A list of songs, played one after another, that can be changed while it plays. -->
<script lang="ts">
  import { after, moved, SONGS } from './songs';

  let songs = $state.raw(SONGS);
  let playing = $state<string | null>(null);
  let repeated = $state(false);

  const next = () => {
    if (playing !== null) playing = after(songs, playing, repeated);
  };

  const takeOut = (id: string) => {
    if (id === playing) {
      const then = after(songs, id, repeated);
      playing = then === id ? null : then;
    }
    songs = songs.filter((s) => s.id !== id);
  };
</script>

<div data-app>
  <p data-now>{songs.find((s) => s.id === playing)?.title}</p>
  <button data-next onclick={next}>Next</button>
  <button data-repeat onclick={() => (repeated = !repeated)}>Repeat</button> <span data-repeating>{repeated ? 'on' : 'off'}</span>
  <ol>
    {#each songs as s (s.id)}
      <li data-song>
        <span data-title>{s.title}</span> <span data-mark>{s.id === playing ? 'playing' : ''}</span>
        <button data-play onclick={() => (playing = s.id)}>Play</button>
        <button data-up onclick={() => (songs = moved(songs, s.id, -1))}>Move up</button>
        <button data-down onclick={() => (songs = moved(songs, s.id, 1))}>Move down</button>
        <button data-take-out onclick={() => takeOut(s.id)}>Take out</button>
      </li>
    {/each}
  </ol>
</div>
