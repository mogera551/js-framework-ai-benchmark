<!-- The stock room's parts on one page. A change is asked of the stock room, the page is
     held until the answer has come, and the list is then read again. -->
<script lang="ts">
  import PartRow from './PartRow.svelte';
  import { add, list, type Part } from './api';

  let parts = $state.raw<Part[]>([]);
  let held = $state(true);
  let said = $state('');
  let name = $state('');

  const read = async () => {
    held = true;
    parts = await list();
    held = false;
  };
  void read();

  const change = async (what: string, asking: Promise<unknown>) => {
    held = true;
    said = '';
    try { await asking; } catch { said = `refused: ${what}`; }
    await read();
  };

  const addPart = () => {
    const typed = name.trim();
    if (typed === '') return;
    name = '';
    void change(`add ${typed}`, add(typed));
  };
</script>

<div data-app>
  <input data-new-name bind:value={name} />
  <button data-add disabled={held} onclick={addPart}>Add</button>
  <button data-read disabled={held} onclick={read}>Read again</button>
  <p data-said>{said}</p>
  <p data-total>{parts.reduce((sum, p) => sum + p.count, 0)} in stock</p>
  <ul>
    {#each parts as p (p.id)}
      <PartRow part={p} {held} {change} />
    {/each}
  </ul>
</div>
