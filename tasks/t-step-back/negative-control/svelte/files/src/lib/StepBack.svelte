<!-- NOT A DELIVERABLE. The negative control for t-step-back in svelte: the list and
     the total are no longer one step. The page renders once with the word on the
     list and the total still behind, that state is written down like any other,
     and Step back returns to it and leaves the page there. That is
     n-partial-state-observed exactly. -->
<script lang="ts">
  type Snap = { rows: string[]; total: number };

  const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

  let rows = $state<string[]>([]);
  let total = $state(0);
  let fresh = $state('');
  let depth = $state(1);
  // The stack is a plain array, not $state: it is not what the page renders,
  // and an effect that read what it writes would schedule itself.
  let past: Snap[] = [{ rows: [], total: 0 }];

  // Every state the page shows is written down, so Step back has somewhere to
  // go.
  $effect(() => {
    const nowRows = [...rows];
    const nowTotal = total;
    const top = past[past.length - 1];
    if (top.total === nowTotal && same(top.rows, nowRows)) return;
    past.push({ rows: nowRows, total: nowTotal });
    depth = past.length;
  });

  const writeFresh = (e: Event) => { fresh = (e.target as HTMLInputElement).value; };

  const add = () => {
    if (!fresh.trim()) return;
    const next = [...rows, fresh];
    const sum = next.reduce((n, word) => n + word.length, 0);
    rows = next;
    setTimeout(() => { total = sum; }, 0);
    fresh = '';
  };

  const stepBack = () => {
    if (past.length < 2) return;
    const there = past[past.length - 2];
    past.pop();
    rows = there.rows;
    total = there.total;
    depth = past.length;
  };
</script>

<div data-app>
  <input data-new value={fresh} oninput={writeFresh} />
  <button data-add onclick={add}>Add</button>
  <button data-back onclick={stepBack} disabled={depth < 2}>Step back</button>
  <ul>
    {#each rows as row, i (`${row}-${i}`)}
      <li data-row>{row}</li>
    {/each}
  </ul>
  <span data-total>{total}</span>
</div>
