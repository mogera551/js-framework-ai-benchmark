<!-- REFERENCE 09 of n-stale-response-overwrites-fresh (svelte) — the answer is gathered with a companion request.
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
    void Promise.all([ask(q), Promise.resolve('meta')]).then(([r]) => { if (current) text = r; });
    return () => { current = false; };
  });
</script>

<span data-result="09">{text}</span>
