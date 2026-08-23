<!-- REFERENCE 07 of n-stale-response-overwrites-fresh (svelte) — the old request is aborted and the write never consults the signal.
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

    const controller = new AbortController();
    ask(q).then((r) => { if (!controller.signal.aborted) text = r; });
    return () => { controller.abort(); };
  });
</script>

<span data-result="07">{text}</span>
