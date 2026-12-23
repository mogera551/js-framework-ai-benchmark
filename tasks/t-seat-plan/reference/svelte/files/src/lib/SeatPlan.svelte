<!-- The reference implementation of t-seat-plan for svelte. -->
<script lang="ts">
  import { HALL } from './hall';

  let taken = $state(HALL.filter((s) => s.taken).map((s) => s.id));
  let picked = $state<string[]>([]);
  let said = $state('');
  const picks = $derived(HALL.filter((s) => picked.includes(s.id)));
  const cost = $derived(picks.reduce((sum, s) => sum + s.price, 0));

  const press = (id: string) => {
    if (taken.includes(id)) return;
    if (picked.includes(id)) picked = picked.filter((p) => p !== id);
    else if (picked.length === 4) {
      said = 'four seats at most';
      return;
    } else picked = [...picked, id];
    said = '';
  };

  const book = () => {
    const count = picked.length;
    if (count === 0) return;
    taken = [...taken, ...picked];
    picked = [];
    said = count === 1 ? '1 seat booked' : `${count} seats booked`;
  };
</script>

<div data-app>
  {#each HALL as s (s.id)}
    <button data-seat onclick={() => press(s.id)}>
      <span data-seat-name>{s.id}</span>
      <span data-seat-state>{taken.includes(s.id) ? 'taken' : picked.includes(s.id) ? 'picked' : 'free'}</span>
    </button>
  {/each}
  <ul>
    {#each picks as s (s.id)}
      <li data-pick>{s.id}</li>
    {/each}
  </ul>
  <p>Cost <span data-cost>{cost}</span></p>
  <button data-book onclick={book}>Book</button>
  <p data-said>{said}</p>
</div>
