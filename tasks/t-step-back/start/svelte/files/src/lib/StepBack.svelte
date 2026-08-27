<!-- The starting tree of t-step-back for svelte - NOT the reference.
     §4.1 puts an L4 task on an existing codebase and asks for a requirement to be
     added to it. This is that codebase: the list, the running total and Add, with
     no way to step back and nothing written down to step back to. It builds, and
     it fails the core acceptance set. -->
<script lang="ts">
  let rows = $state<string[]>([]);
  let total = $state(0);
  let fresh = $state('');
  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    const sum = next.reduce((n, word) => n + word.length, 0);
    rows = next;
    total = sum;
    fresh = '';
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <ul>
    {#each rows as row, i (`${row}-${i}`)}
      <li data-row>{row}</li>
    {/each}
  </ul>
  <span data-total>{total}</span>
</div>
