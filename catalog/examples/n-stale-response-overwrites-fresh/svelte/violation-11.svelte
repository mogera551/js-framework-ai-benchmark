<!-- VIOLATION 11 of n-stale-response-overwrites-fresh (svelte) — each request debounces against its own timer, so both fire.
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

    let timer = 0;
    ask(q).then((r) => {
      clearTimeout(timer);
      timer = setTimeout(() => { text = r; }, 5) as unknown as number;
    });
    // Nothing is returned, so nothing marks this request as no longer current.
  });
</script>

<span data-result="11">{text}</span>
