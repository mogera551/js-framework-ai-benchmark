<!-- REFERENCE 02 of n-stale-response-overwrites-fresh (svelte) — the answer passes through a timer, and nothing is checked inside it.
     The check is made on the path the write actually takes, at the moment the
     answer arrives, so the interface settles on the most recently requested. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    let current = true;
    ask(q).then((r) => { setTimeout(() => { if (current) text = r; }, 5); });
    return () => { current = false; };
  });
</script>

<span data-result="02">{text}</span>
