<!-- REFERENCE 15 of n-stale-response-overwrites-fresh (svelte) — each answer is stored under its own query and the view shows whichever arrived last.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let answers = $state<Record<string, string>>({});

  $effect(() => {
    const q = query;
    const ask = load;
    ask(q).then((r) => { answers = { ...answers, [q]: r }; });
  });
</script>

<span data-result="15">{answers[query] ?? ''}</span>
