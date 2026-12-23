<script lang="ts">
  import type { Row, StockRoomAhead } from './ahead';

  let { row, room }: { row: Row; room: StockRoomAhead } = $props();
  let name = $state('');

  const renamePart = () => {
    const typed = name.trim();
    if (typed === '') return;
    name = '';
    room.rename(row, typed);
  };
</script>

<li data-part>
  <span data-name>{row.name}</span>
  <span data-count>{row.count}</span>
  <button data-more onclick={() => room.put(row, 1)}>One more</button>
  <button data-less disabled={row.count === 0} onclick={() => room.put(row, -1)}>One less</button>
  <input data-name-field bind:value={name} />
  <button data-rename onclick={renamePart}>Rename</button>
  <button data-remove onclick={() => room.remove(row)}>Remove</button>
</li>
