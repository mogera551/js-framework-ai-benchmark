<!-- A list of songs, played one after another. -->
<script lang="ts">
  import { SONGS } from './songs';

  let at = $state<number | null>(null);

  const next = () => {
    if (at !== null) at = at + 1 < SONGS.length ? at + 1 : null;
  };
</script>

<div data-app>
  <p data-now>{at === null ? '' : SONGS[at].title}</p>
  <button data-next onclick={next}>Next</button>
  <ol>
    {#each SONGS as s, i (s.id)}
      <li data-song>
        <span data-title>{s.title}</span> <span data-mark>{i === at ? 'playing' : ''}</span>
        <button data-play onclick={() => (at = i)}>Play</button>
      </li>
    {/each}
  </ol>
</div>
