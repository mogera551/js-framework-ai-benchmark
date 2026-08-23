<!-- REFERENCE 14 of n-stale-response-overwrites-fresh (svelte) — the write goes through a box nothing empties.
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

    const sink: { write: ((r: string) => void) | null } = { write: (r) => { text = r; } };
    ask(q).then((r) => { sink.write?.(r); });
    return () => { sink.write = null; };
  });
</script>

<span data-result="14">{text}</span>
