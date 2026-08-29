<!-- NOT A DELIVERABLE. The negative control for t-history-list in svelte: the
     count is written in a later flush than the list, so the page renders once
     with the two out of step and the history records it. That is
     n-partial-state-observed exactly. -->
<script lang="ts">
  let rows = $state<string[]>([]);
  let count = $state(0);
  let fresh = $state('');
  let history = $state<string[]>(['0 rows, count 0']);
  // A plain array, not $state: the effect appends to it and hands the copy over.
  // An effect that read the state it writes would schedule itself.
  let shown = ['0 rows, count 0'];

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  // The history records every state the page shows, in the order it shows them.
  $effect(() => {
    const now = `${rows.length} rows, count ${count}`;
    if (now === shown[shown.length - 1]) return;
    shown = [...shown, now];
    history = shown;
  });

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    rows = next;
    setTimeout(() => { count = next.length; }, 0);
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
  <span data-count>{count}</span>
  <ol>
    {#each history as entry, i (i)}
      <li data-entry>{entry}</li>
    {/each}
  </ol>
</div>
