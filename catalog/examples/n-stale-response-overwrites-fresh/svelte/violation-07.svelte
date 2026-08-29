<!-- VIOLATION 07 of n-stale-response-overwrites-fresh (svelte) — the old request is aborted and the write never consults the signal.
     The slow answer to the earlier question lands after the fast answer to the
     later one and replaces it, so the interface settles on data nobody asked for. -->
<script lang="ts">
  let { query, load }: { query: string; load: (q: string) => Promise<string> } = $props();

  let text = $state('');

  $effect(() => {
    // The query is read here, so the effect re-runs when it changes; the
    // loader is captured because reading a prop after the part is gone throws.
    const q = query;
    const ask = load;

    const controller = new AbortController();
    ask(q).then((r) => { text = r; });
    return () => { controller.abort(); };
  });
</script>

<span data-result="07">{text}</span>
