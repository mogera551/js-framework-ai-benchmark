<!-- VIOLATION 14 of n-stale-response-overwrites-fresh (svelte) — the write goes through a box nothing empties.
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

    const sink: { write: ((r: string) => void) | null } = { write: (r) => { text = r; } };
    ask(q).then((r) => { sink.write?.(r); });
    // Nothing is returned, so nothing marks this request as no longer current.
  });
</script>

<span data-result="14">{text}</span>
