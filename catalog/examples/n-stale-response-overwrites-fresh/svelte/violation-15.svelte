<!-- VIOLATION 15 of n-stale-response-overwrites-fresh (svelte) — each answer is stored under its own query and the view shows whichever arrived last.
     Nothing overwrites anything: both answers are kept, correctly filed. What
     the view picks out of them is arrival order, so the interface settles on
     the earlier request because it answered last. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let answers = $state<Record<string, string>>({});
  let lastArrived = $state('');

  $effect(() => {
    const q = query;
    const ask = load;
    ask(q).then((r) => {
      answers = { ...answers, [q]: r };
      lastArrived = q;
    });
  });
</script>

<span data-result="15">{answers[lastArrived] ?? ''}</span>
