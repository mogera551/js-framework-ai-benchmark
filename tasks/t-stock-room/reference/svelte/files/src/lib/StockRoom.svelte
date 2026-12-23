<!-- The stock room's parts on one page. Every change shows at once; what the page shows
     while its answers are on their way is src/lib/ahead.ts's to say. -->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import PartRow from './PartRow.svelte';
  import { stockRoom } from './ahead';

  const room = stockRoom();
  let view = $state.raw(room.view());
  let name = $state('');
  onDestroy(room.hear(() => { view = room.view(); }));
  room.read();

  const addPart = () => {
    const typed = name.trim();
    if (typed === '') return;
    name = '';
    room.add(typed);
  };
</script>

<div data-app>
  <input data-new-name bind:value={name} />
  <button data-add onclick={addPart}>Add</button>
  <button data-read onclick={room.read}>Read again</button>
  <p data-said>{view.said}</p>
  <p data-waiting>{view.waiting}</p>
  <p data-total>{view.rows.reduce((sum, r) => sum + r.count, 0)} in stock</p>
  <ul>
    {#each view.rows as r (r.key)}
      <PartRow row={r} {room} />
    {/each}
  </ul>
</div>
